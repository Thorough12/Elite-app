from celery import shared_task
import asyncio
from agency.pdf_spliter import main
from agency.models import PDFForm, PDFFormField, FilledPDFForm
from core.models import ClientProfile, OfficeProfile, User, FolderName, StaffDocuments, Records
import json
import logging
from agency.pdf_spliter import download
import uuid
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from io import BytesIO
from weasyprint import HTML, CSS
from agency.utils import get_file_info_from_url
from agency.payroll import main_payroll

logger = logging.getLogger(__name__)

# @shared_task
# def demo(compliance_form_id, file_url):   
#     logger.info("Enter data parsing")
#     data = asyncio.run(main(file_url))
#     if isinstance(data, str):
#         try:
#             data_dict = json.loads(data)
#         except json.JSONDecodeError:
#             data_dict = {}
#     else:
#         data_dict = data
#     pdf_instance = PDFForm.objects.filter(id=compliance_form_id).first()
#     logger.info("mid of data and start to data saving")
#     # Example usage:
#     if not PDFFormField.objects.filter(form=pdf_instance).exists():
#         pdf_form_field = PDFFormField.objects.create(form=pdf_instance, form_with_fields=data_dict)
#     pdf_instance.is_form_created = True
#     pdf_instance.save()
#     logger.info("data save and status changed succesfully")
#     return "Done"


def threading_demo(compliance_form_id, file_url):   
    logger.info("Enter data parsing")
    data = asyncio.run(main(file_url))
    if isinstance(data, str):
        try:
            data_dict = json.loads(data)
        except json.JSONDecodeError:
            data_dict = {}
    else:
        data_dict = data
    try:
        data_list = list(data_dict.items())
    except:
        data_list = []
    pdf_instance = PDFForm.objects.filter(id=compliance_form_id).first()
    logger.info("mid of data and start to data saving")
    # Example usage:
    if not PDFFormField.objects.filter(form=pdf_instance).exists():
        pdf_form_field = PDFFormField.objects.create(form=pdf_instance, form_with_fields=data_list)
    pdf_instance.is_form_created = True
    pdf_instance.save()
    logger.info(f"data save and status changed succesfully")
    return "Done"



def generate_pdf(file_url, json_data, form_response, user, agency_profile):
    logger.info("Enter generate pdf function")
    exist_pdf_format = FilledPDFForm.objects.filter(form_url=file_url).last()
    if exist_pdf_format and "Error generating HTML" in exist_pdf_format.form_html:
        exist_pdf_format = None
    # logger.info(f"Print existing filled form  reference{exist_pdf_format.pdf_form_url}")
    response = asyncio.run(download(file_url if not exist_pdf_format else exist_pdf_format.form_html, json_data, 
                                    is_first_time=False if exist_pdf_format else True))
    # print(response, type(response))
    pdf_bytes = html_to_pdf_bytes(response)
    pdf_url = save_pdf_to_s3(pdf_bytes)
    pdf_create = FilledPDFForm.objects.create(user=user, form_response=form_response, pdf_form_url=pdf_url, 
                                              form_url=file_url, form_html=response)
    
    file_name, file_size = get_file_info_from_url(pdf_url)
    if not file_name:
        file_name = "Not Found"
    if not file_size:
        file_size = 0
    if not FolderName.objects.filter(agency=agency_profile, name="Compliance", category="assessments").exists():
        folder = FolderName.objects.create(agency=agency_profile, name="Compliance", category="assessments")
    else:
        folder = FolderName.objects.filter(agency=agency_profile, name="Compliance", category="assessments").first()
    
    if user.role == User.CLIENT:
        user_profile = ClientProfile.objects.filter(user=user).first()
        Records.objects.create(user=user_profile, folder=folder, document_name=file_name, document_size=file_size, document_url=pdf_url)
    elif user.role == User.CAREGIVER:
        user_profile = OfficeProfile.objects.filter(user=user).first()
        StaffDocuments.objects.create(user=user_profile, folder=folder, document_name=file_name, document_size=file_size, document_url=pdf_url)
    
    logger.info("Exit generate pdf function")


def save_pdf_to_s3(pdf_bytes):
    logger.info("Enter save pdf in s3 function")
    from datetime import datetime
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_name = f"generated_pdfs/{uuid.uuid4()}/{timestamp}.pdf"
    default_storage.save(file_name, ContentFile(pdf_bytes))
    url = default_storage.url(file_name)
    logger.info("Exit save pdf in s3 function")
    return url.split("?")[0]

def html_to_pdf_bytes(html_code: str) -> bytes:
    logger.info("Enter html to pdf function")
    
    css = CSS(string='''
        @page { size: A4 portrait; margin: 20mm; }
        body { width: 100%; }
        
    ''')
    pdf_io = BytesIO()
    HTML(string=html_code).write_pdf(target=pdf_io, stylesheets=[css])
    pdf_io.seek(0)
    logger.info("Exit html to pdf function")
    return pdf_io.getvalue()



def generate_payroll_task(agency_profile, start_date, end_date):
    logger.info("Enter generate payroll function in tasks.py")
    test = asyncio.run(main_payroll(agency_profile, start_date, end_date))
    # print(test)
    logger.info("Exit generate payroll function in tasks.py")
    return "Done"