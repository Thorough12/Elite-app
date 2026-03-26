import InputField from "./common/InputField"
import DobDatePicker from "./common/DobDatePicker"

function ClientInformations() {
    return (
        <div className="form-single-card">
            <h4>Fill the form</h4>
            <form action="">
                <div className="row">
                    <div className="col-lg-6">
                        <InputField type="text" placeholder="Enter first name" value="" id="name" name="name" label="First name" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-6">
                        <InputField type="text" placeholder="Enter last name" value="" id="name" name="name" label="last name" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-12">
                        <div className="form-group">
                            <label htmlFor="">Address</label>
                            <textarea name="" id="" placeholder="Enter first name" />
                        </div>
                    </div>
                    <div className="col-lg-3">
                        <InputField type="tel" placeholder="Enter Phone no" value="" id="name" name="name" label="Phone no." className="form-control no-icon" />
                    </div>
                    <div className="col-lg-3">
                        <DobDatePicker formik={{
                            values: { date_of_birth: '' },
                            errors: {},
                            touched: {},
                            setFieldValue: () => {},
                            setFieldTouched: () => {},
                            handleBlur: () => {},
                        } as any} name="date_of_birth" label="Date of birth" placeholder="MM-DD-YYYY" />
                    </div>
                    <div className="col-lg-3">
                        <InputField type="text" placeholder="Enter Date" value="" id="name" name="name" label="Diagnosis" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-3">
                        <InputField type="date" placeholder="Enter Date" value="" id="name" name="name" label="Anticipated discharge date" className="form-control no-icon" />
                    </div>


                    <div className="col-lg-3">
                        <InputField type="text" placeholder="Enter name" value="" id="name" name="name" label="Discharge Instrucions" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-3">
                        <InputField type="date" placeholder="Enter name" value="" id="name" name="name" label="Current care settings" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-3">
                        <InputField type="text" placeholder="Enter name" value="" id="name" name="name" label="Primary doctor" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-3">
                        <InputField type="date" placeholder="Enter name" value="" id="name" name="name" label="Location" className="form-control no-icon" />
                    </div>



                    <div className="col-lg-4">
                        <InputField type="text" placeholder="Enter name" value="" id="name" name="name" label="Emergency Contact" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-4">
                        <InputField type="tel" placeholder="Enter name" value="" id="name" name="name" label="Phone no." className="form-control no-icon" />
                    </div>
                    <div className="col-lg-4">
                        <InputField type="text" placeholder="Enter name" value="" id="name" name="name" label="Relationship" className="form-control no-icon" />
                    </div>


                    <div className="col-lg-6">
                        <InputField type="text" placeholder="Enter first name" value="" id="name" name="name" label="Care conference Date/Location" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-6">
                        <InputField type="text" placeholder="Enter last name" value="" id="name" name="name" label="FHC Apt. Date/Location" className="form-control no-icon" />
                    </div>
                </div>


            </form>

        </div>
    )
}

export default ClientInformations