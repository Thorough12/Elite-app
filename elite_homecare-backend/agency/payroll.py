from core.models import OfficeProfile
from agency.models import Payroll, Schedule, Attendance
import logging
from asgiref.sync import sync_to_async
from django.db.models import Sum

logger = logging.getLogger(__name__)


@sync_to_async
def generate_payroll(agency_profile, start_date, end_date):
    logger.info("Enter into generate function")
    caregiver = OfficeProfile.objects.filter(agencies=agency_profile, is_conn_to_agency=True).order_by("-created_at")
    # office_staff = OfficeProfile.objects.filter(agency=agency_profile, is_conn_to_agency=True).order_by("-created_at")
    all_employees = caregiver 
    payroll_list = []
    for employee in all_employees:
        schedule_range = Schedule.objects.filter(caregiver=employee, start_date__lte=end_date, 
                                           end_date__gte=start_date)
        # logger.info(f"Schedules: {schedule_range}")
        schedule_hours = schedule_range.aggregate(total_hours=Sum("total_hours")).get("total_hours")
        # logger.info(f"schedule_hours aggregate: assigned hour{schedule_hours}")
        if not schedule_hours:
            schedule_hours = 0
        # logger.info(f"schedule_hours if agg zero: assigned hour{schedule_hours}")
        attendance = Attendance.objects.filter(schedule__in=schedule_range)
        # logger.info(f"schedule_hours if agg zero start attendence: assigned hour{attendance}")
        attendance_hours = attendance.aggregate(total_hours_worked=Sum("total_hour_worked")).get("total_hours_worked")
        # logger.info(f"Enter Payroll Attendance count: worked hour aggregate{attendance_hours}")
        if not attendance_hours:
            attendance_hours = 0
        # logger.info(f"Enter Payroll Attendance count: worked hour{attendance_hours}")
            
        payroll = Payroll(caregiver=employee, agency=agency_profile, period_start=start_date, period_end=end_date,
                          assigned_hours=schedule_hours, total_hours=attendance_hours, pay_rate=employee.rate_per_hour, 
                          gross_pay=employee.rate_per_hour*attendance_hours, deductions=0)
        payroll.net_pay = payroll.gross_pay-payroll.deductions
        payroll_list.append(payroll)
    Payroll.objects.bulk_create(payroll_list)
    logger.info("Exit into generate function")
    return "Done"


async def main_payroll(agency_profile, start_date, end_date):
    logger.info("Enter main function")
    payroll = await generate_payroll(agency_profile, start_date, end_date)
    logger.info("Exit main function")
    return payroll


    