from PyPDF2 import PdfReader, PdfWriter
from tempfile import NamedTemporaryFile
import requests
import os
import json
import tempfile
import datetime
import shutil
from openai import AsyncOpenAI
from dotenv import load_dotenv
load_dotenv()
import logging

client = AsyncOpenAI()

logger = logging.getLogger(__name__)

class PdfGen2:
    def __init__(self, client):
        self.client = client

    async def uploadPdfToOpenAi(self, filepath: str) -> json:
        logger.info("Enter upload pdf from local")
        try:
            # Open file safely using context manager
            with open(filepath, "rb") as file:
                # Use await for async file upload
                response = await self.client.files.create(
                    file=file,
                    purpose="assistants"
                )
            logger.info("Exit upload pdf from local")
            return response
        except Exception as e:
            logger.error("Error in upload pdf from local")
            return json.dumps({"error": str(e)}) 
    
    
    async def uploadPdfToOpenAiFromS3(self, filepath: str) -> json:
        logger.info("Enter upload pdf from s3")
        try:
            # If the filepath is a URL (S3 or HTTP), download it first
            if filepath.startswith("http://") or filepath.startswith("https://"):
                response = requests.get(filepath)
                if response.status_code != 200:
                    return json.dumps({"error": f"Failed to download file from {filepath}. Status code: {response.status_code}"})
                # Save to a temporary file
                with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as temp_file:
                    temp_file.write(response.content)
                    temp_file_path = temp_file.name
                file_to_upload = temp_file_path
            else:
                file_to_upload = filepath

            # Open file safely using context manager
            with open(file_to_upload, "rb") as file:
                response = await self.client.files.create(
                    file=file,
                    purpose="assistants"
                )

            # Clean up temp file if used
            if filepath.startswith("http") and os.path.exists(file_to_upload):
                os.remove(file_to_upload)
            logger.info("Exit upload pdf from s3")
            return response
        except Exception as e:
            logger.error("Error in upload pdf from s3")
            return json.dumps({"error": str(e)})
        
    
    async def extract_dropdown_fields(self,path:str)->json:
        temp_file_path = path
        output_fields = {}

        try:
            logger.info("Enter extract dropdown fields from pdf")
            # Handle URL input
            if path.startswith("http://") or path.startswith("https://"):
                response = requests.get(path)
                if response.status_code != 200:
                    raise Exception(f"File not found at {path}. Error Code: {response.status_code}")
                
                with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as temp_file:
                    temp_file.write(response.content)
                    temp_file_path = temp_file.name

            # Load PDF
            reader = PdfReader(temp_file_path)
            
            fields = reader.get_fields()


            if not fields:
                return json.dumps({"message": "No dropdowns or list fields found in this file."})

            # Extract dropdowns
            for field_name, field in fields.items():
                if "/Opt" in field:
                    output_fields[field_name] = field["/Opt"]

            if not output_fields:
                return json.dumps({"message": "No dropdown fields available in the PDF."})
            
            logger.info("Exit extract dropdown fields from pdf")
            
            return json.dumps(output_fields, indent=2)

        except Exception as e:
            logger.info("Error in extract dropdown fields from pdf")
            return json.dumps({"error": str(e)})

        finally:
            # Clean up temporary file if used
            if path.startswith("http") and os.path.exists(temp_file_path):
                os.remove(temp_file_path)
                logger.info("Temporary file remove from extract dropdown fields from pdf")

    async def call_to_openai(self, prompt1, prompt3, file):
        logger.info("Enter Open Ai Call function for first time call to extract fields")
        response = await client.responses.create(
            model="gpt-4.1",
            input=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "input_file",
                        "file_id": file.id,
                    },
                    {
                        "type": "input_text",
                        "text": prompt1,
                    },
                    {
                        "type": "input_text",
                        "text": prompt3,
                    },
                    ]}],
                    temperature=0.7)
        logger.info("Exit Open Ai Call function for first time call to extract fields")
        return response.output_text 

    async def pdf_spliter(self,input_pdf_path:str)->str:
        logger.info("Enter PDF splitter function")
        temp_file_path=""

        dt = datetime.datetime.now().strftime("%Y_%m_%d_%H_%M_%S_%f")
        try:
            folderpath = os.path.abspath(f"./temp_folder/{dt}")
            os.makedirs(folderpath, exist_ok=True)
            
        except Exception as e:
            logger.error("Error in PDF splitter function while create folder")
            raise RuntimeError(f"Could not create temp folder: {e}")
                


        if input_pdf_path.startswith("http"):

            response =  requests.get(input_pdf_path)

            if response.status_code!=200:
                raise FileNotFoundError(f"File not found at path {input_pdf_path}")
            else:
                print(response.status_code)
        
            try:
                with NamedTemporaryFile(suffix=".pdf", delete=False) as temp_file:
                    temp_file.write(response.content)
                    temp_file_path=temp_file.name
            except Exception as e:
                return f"Error: {e}"
            
        else:
            temp_file_path=input_pdf_path

        reader = PdfReader(temp_file_path)
        print(f"Total Number of Pages:\t {len(reader.pages)}")

        for page_no in range(len(reader.pages)):
            writer = PdfWriter()
            # print("Current Page No:",page_no)

            page = reader.pages[page_no]
            writer.add_page(page)

            file_name=f"{folderpath}/output_file_{page_no+1}.pdf"

            with open(file_name,"wb") as file:
                writer.write(file)

        logger.info("Exit PDF splitter function")        
        return folderpath

    async def get_sorted_pdf_paths(self, directory):
        logger.info("Enter sorted pdf according name")
        files = os.listdir(directory)
        pdf_files = [f for f in files if f.startswith("output") and f.endswith(".pdf")]
        logger.info("Exit sorted pdf according name")
        return pdf_files        

    async def final_call_to_openai(self,responsefromllm, dropdownfields, format):
        logger.info("Enter Final LLm Call to merge dropdown and first llm response")
        
        prompt1 = f"""This is the responce from OpenAI bassed on a form uploaded always try to maintain this kind of format: {format}"""
        prompt2 = f"""The file uploaded to OpenAI contains dropdown fields: {dropdownfields}
            – Just provide the format in JSON.
            – Do not include any extra words, explanations, summaries, characters, or symbols.
            – Only return the JSON structure.

            """

        response = await client.responses.create(
            model="gpt-4.1",
            input=[
            {
                "role": "user",
                "content": [
                    
                    {
                        "type": "input_text",
                        "text": responsefromllm,
                    },
                    {
                        "type": "input_text",
                        "text": prompt1,
                    },
                    {
                        "type": "input_text",
                        "text": prompt2,
                    },
                    ]}],
                    temperature=0.7)
        logger.info("Exit Final LLm Call to merge dropdown and first llm response")
        return response.output_text 

    async def process_single_page(self,filepath, prompt1, prompt3):
        logger.info("Enter to get all fields per single page - function(process_single_page)")
        try:
            # Upload and call OpenAI
            file_result = await self.uploadPdfToOpenAi(filepath)
            raw_response = await self.call_to_openai(prompt1, prompt3, file_result)
            
            # Try parsing response as JSON
            logger.info("Exit to get all fields per single page - function(process_single_page)")
            return json.loads(raw_response)
        
        except Exception as e:
            logger.error("Error in to get all fields per single page - function(process_single_page)")
            print(f"⚠️ Error processing {filepath}: {e}")
            return None
    
    
    async def calling_llm_for_html(self, pdf_path, prompt, filled_data, sample_pdf_reference):
        logger.info("Enter llm call to get html of pdf - function(calling_llm_for_html)")
        try:
            # Build inputs list safely
            inputs = [
                {"type": "input_file", "file_id": pdf_path.id},
                {"type": "input_text", "text": prompt},
                {"type": "input_text", "text": filled_data}
            ]

            if sample_pdf_reference:
                # Insert sample filled file before prompt
                inputs.insert(1, {"type": "input_file", "file_id": sample_pdf_reference.id})

            # LLM API call
            response = await client.responses.create(
                model="gpt-4.1",
                input=[{"role": "user", "content": inputs}],
                temperature=0.7
            )

            logger.info("Exit llm call to get html of pdf - function(calling_llm_for_html)")
            return response.output_text

        except Exception as e:
            logger.error(f"Error during LLM call: {e}")

        

pdf_gen = PdfGen2(client)


async def main(dirpath: str):
    logger.info("Enter main function to call pdf to field extraction function(main)")
    try:

        filepath = await pdf_gen.pdf_spliter(dirpath)
        filenames = await pdf_gen.get_sorted_pdf_paths(filepath)
        dropdowns = await pdf_gen.extract_dropdown_fields(dirpath)

        prompt1 = f"""
                    I have uploaded a PDF form. Please extract all the input fields and group them into logical sections based on the form's headings or layout (like "Client Information", "Medical", "Referral Information", etc.).

                    For each section, return a nested JSON structure where:
                    - Keys are the field labels (as shown in the form).
                    - Values are the input types: "textbox", "textarea", "date", "time", "tel", "checkbox", or "dropdown" as appropriate.

                    Format the output like this:
                    {{
                    "Category Name": {{
                        "Field Label 1": "textbox",
                        "Field Label 2": "checkbox"
                    }}
                    }}

                    Also, create sub-categories if needed.

                    - Then intended output similar as:
                    {{
                    "Language Proficiency": {{
                        "I speak and understand (tick all that apply)": {{
                        "Deutsch": "checkbox",
                        "Français": "checkbox",
                        "English": "checkbox"
                        }}
                    }}
                    }}

                    - For input like dropdowns and option lists, the output must follow the format shown in the example below:

                    {{
                    "Gender": {{
                        "type": "dropdown",
                        "choices": ["male", "female"]
                    }}
                    }}

                    -> Example of overall intended output...

                    {{
                    "Client Information": {{
                        "Today's Date": "textbox",
                        "Today's Time": "textbox",
                        "First Name": "textbox",
                        "Last Name": "textbox",
                        "Gender": {{
                        "type": "dropdown",
                        "choices": ["male", "female"]
                        }}
                        ...
                    }},
                    "Check Services Needed": {{
                        "Companion": {{
                        "Support, friendship,socialization": "checkbox",
                        "Encourage/assist in participation with social activities": "checkbox",
                        ...
                        }},
                        "Personal Assistance": {{
                        "Bathing, toileting, personal hygiene assistance": "checkbox",
                        "Grooming and dressing supervision": "checkbox",
                        ...
                        }},
                        "Medical": {{
                        "Bathing, toileting, personal hygiene assistance": "checkbox",
                        "Grooming and dressing supervision": "checkbox",
                        ...
                        }}
                    }}
                    }}

                    - Like above structure, always create sub groups for better readability.

                    Carefully detect if a field is a dropdown, list box, or combo box using the information provided in the variable `dropdowns`. If it is, then use "dropdown" as the type, not "textbox", "textarea", or "checkbox".
                    For Dropdowns, Combo box and list Box please refer from here, take the Name and then Type and Options of Dropdowns: {dropdowns}
                    Make sure the field labels are human-readable and reflect the actual form wording. Avoid generic names like "field_1" or "Check Box 1"—instead, use descriptive text from the form.

                    I want to use the JSON to build a dynamic HTML form.

                    If there are **no input fields in the PDF**, return an empty JSON object: `{{}}` (do not return any explanation or text).

                    Just give me the JSON only—no extra titles, comments, or explanation. The output should begin and end with `{{` and `}}` (or be `{{}}` if empty).

                    Do not create any nested JSON structures or subsections—just flat sections per logical group.
                    """
        
        prompt3 = """
                    You are given a JSON object representing extracted form fields from a home care agency compliance form. Your task is to format this JSON into a specific structure, preserving the exact order of sections and fields as they appear in the input JSON.

                    🔒 STRICTLY FOLLOW THIS FORMAT for every field:
                    {
                    "Section Name": {
                        "Field Label": {
                        "type": "text" | "checkbox" | "dropdown",
                        "value": "",
                        "options": [...]  // Only include if type is "dropdown"
                        }
                    }
                    }

                    ❗ DO NOT return field values as plain strings like "textbox", "checkbox", etc.
                    ✅ Always return a dictionary with the keys: "type", "value", and optionally "options".
                    ✅ Set "value" as an empty string "" for all fields by default.
                    ✅ If the field is a dropdown, include "options" as a list of choices.

                    📐 IMPORTANT:
                    - Do NOT change the order of sections or fields. Preserve the order exactly as it appears in the input JSON.
                    - Do not reorder, invent, or omit any sections or fields.
                    - Use the exact section headings and field labels as provided in the input.
                    - If there are subsections, nest them as in the input, preserving their order.

                    ---

                    📌 Example Output Format:

                    {
                    "Client Information": {
                        "First Name": { "type": "text", "value": "" },
                        "Gender": {
                        "type": "dropdown",
                        "value": "",
                        "options": ["Male", "Female", "Other"]
                        }
                    },
                    "Medical Details": {
                        "Diagnosis": { "type": "text", "value": "" },
                        "Hands-on assistance with transfers and mobility": { "type": "checkbox", "value": "" }
                    },
                    "Preferences": {
                        "Favourite colour": {
                        "type": "dropdown",
                        "value": "",
                        "options": ["Red", "Blue", "Green"]
                        }
                    },
                    "Check Services Needed": {
                        "Companion": {
                        "Support, friendship, socialization": { "type": "checkbox", "value": "" },
                        "Encourage/assist in participation with social activities": { "type": "checkbox", "value": "" }
                        },
                        "Personal Assistance": {
                        "Bathing, toileting, personal hygiene assistance": { "type": "checkbox", "value": "" }
                        }
                    }
                    }

                    This structure MUST be followed exactly. Do not add or return any explanation, comments, or extra text—only the JSON. Do not change the order of sections or fields from the input JSON.
                    """


        # Create parallel tasks
        tasks = [
            pdf_gen.process_single_page(f"{filepath}/{filename}", prompt1, prompt3)
            for filename in filenames
        ]

        # Run all tasks in parallel
        results = await asyncio.gather(*tasks)

        # Filter out any failed or None results
        valid_results = [r for r in results if isinstance(r, dict)]
        # print("Valid result", valid_results)
        # Merge all valid results into a single dict
        merged = {}
        for page_dict in valid_results:
            for k, v in page_dict.items():
                # if k in merged and isinstance(merged[k], dict) and isinstance(v, dict):
                #     merged[k].update(v)
                # else:
                merged[k] = v
        # print("merged",merged)
        # Final cleanup & format call
        merged_text = json.dumps(merged, indent=2)
    
        final_response = await pdf_gen.final_call_to_openai(merged_text, dropdowns, prompt3)

        # with open("./creat1.txt", "wb+") as f:
        #     f.write(final_response.encode())
        # print(final_response)
        logger.info("Exit main function to call pdf to field extraction function(main)")
        return final_response

    except Exception as e:
        logger.error("Error in main function to call pdf to field extraction function(main)")
        return f"Error Occured: {e}"

    finally:
        if os.path.exists(filepath):
            shutil.rmtree(filepath)
            print(f"Deleted directory: {filepath}")
    

    

    

import asyncio

# print(asyncio.run(main("/home/wadmin/Downloads/POC/FastApi_POC/FastAPI-poc/Elite-OpenAi-FileUpload/new_document_merged.pdf")))

async def download(file_or_html: str, json_data: str, is_first_time: bool):
    logger.info(f"Enter download function")

    try:
        # Define separate prompts for each case
        pdf_prompt = """
        Analyze this PDF file and create an HTML form that:
        
        1. Layout Requirements:
           - Match PDF's visual structure exactly
           - Use semantic HTML5 elements
           - Include clean, A4-compatible styling
           - Use tables/divs with inline styles
        
        2. Form Fields:
           - Convert all form fields to HTML inputs
           - Use appropriate HTML elements (input, select, textarea)
           - Include {{field_name}} placeholders for dynamic content
           - Skip any image/signature fields
           - Maintain exact field positioning
        
        3. Styling:
           - Keep all margins and spacing true to PDF
           - Use inline CSS for consistency
           - Ensure A4 page compatibility
        
        4. Data Integration:
           - Fill placeholders with provided JSON data
           - Leave empty if field not in JSON
           - Preserve formatting for dates/numbers
        
        Return only the filled HTML without any markdown or explanation and make sure that html is proper to create pdf with proper alignment.
        """

        template_prompt = """
        Fill this HTML template with the provided JSON data:
        
        1. Field Replacement:
           - Find all {{field_name}} placeholders
           - Replace with matching JSON values
           - Leave empty if no matching data
           - Preserve exact formatting
        
        2. Requirements:
           - Don't modify HTML structure
           - Keep all styles unchanged
           - Maintain whitespace/layout
           - Preserve all attributes
        
        3. Important:
           - Only replace placeholder content
           - Don't add/remove HTML elements
           - Keep all styling intact
           - Respect existing formatting
        
        Return only the filled HTML without any explanation.
        """

        if is_first_time:
            # Upload reference PDF only
            pdf_path = await pdf_gen.uploadPdfToOpenAiFromS3(file_or_html)
            inputs = [
                {"type": "input_text", "text": pdf_prompt},
                {"type": "input_file", "file_id": pdf_path.id},
                {"type": "input_text", "text": json_data}
            ]
        else:
            # Reuse existing template
            inputs = [
                {"type": "input_text", "text": template_prompt},
                {"type": "input_text", "text": file_or_html},
                {"type": "input_text", "text": json_data}
            ]

        # LLM call
        response = await client.responses.create(
            model="gpt-4.1",
            input=[{"role": "user", "content": inputs}],
            temperature=0.7
        )

        import re
        html = re.sub(r"^```html|^```|```$", "", response.output_text.strip(), flags=re.MULTILINE).strip()
        logger.info(f"Exit download function")
        return html

    except Exception as e:
        logger.error(f"Error in download: {e}")
        return f"<div>Error generating HTML: {str(e)}</div>"