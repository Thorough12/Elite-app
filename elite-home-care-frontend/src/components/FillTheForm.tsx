import InputField from "./common/InputField"

function FillTheForm() {
    return (
        <div className="form-single-card">
            <h4>Fill the form</h4>
            <form action="">
                <div className="row">
                    <div className="col-lg-6">
                        <InputField type="text" placeholder="Select date" value="" id="date" name="date" label="Today’s date" className="form-control no-icon" />
                    </div>
                    <div className="col-lg-6">
                        <InputField type="text" placeholder="Select time" value="" id="time" name="time" label="Today’s time" className="form-control no-icon" />
                    </div>
                </div>


            </form>

        </div>
    )
}

export default FillTheForm