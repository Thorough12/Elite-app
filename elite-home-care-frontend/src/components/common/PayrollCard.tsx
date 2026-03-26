/* eslint-disable @typescript-eslint/no-explicit-any */
import { ImagePath } from '../../theme/ImagePath';

function PayrollCard({ total }: any) {
  return (
    <>
      <div className="payrollcard-w">
        <div className="payrollcard-h">
          <div className="icon">
            <img src={ImagePath.payroll} alt="payroll" />
          </div>
        </div>

        <p>All employees total payroll</p>
        <h4>${total}</h4>
      </div>
    </>
  );
}

export default PayrollCard;
