import InputField from "../../components/common/InputField"

function ReferralInformations() {
    return (
        <div className="form-single-card">
            <h4>Fill the form</h4>
            <form action="">
                <div className="row">
                    <div className="col-lg-4">
                        <InputField type="text" placeholder="Contact" value="" id="date" name="date" label="Contact" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-4">
                        <InputField type="text" placeholder="Select time" value="" id="time" name="time" label="Title" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-4">
                        <InputField type="text" placeholder="Phone" value="" id="time" name="time" label="Phone" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-12">
                        <InputField type="text" placeholder="Follow-up Requested" value="" id="time" name="time" label="Follow-up Requested" className="form-control no-icon" />
                    </div>
                </div>


            </form>

        </div>
    )
}

export default ReferralInformations