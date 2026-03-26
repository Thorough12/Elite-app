import { Tab, Tabs } from "react-bootstrap"
import SignatureDraw from "./SignatureDraw"
import InputField from "./common/InputField"

function Signature() {
    return (
        <div className="check_service_needed_wrap">
            <h4>Draw your signature:</h4>
            <div className="signature_tab">
                <div className="ss-tab-style">
                    <Tabs defaultActiveKey="type" transition={false} id="settings-tabs" className="mb-3">

                        <Tab eventKey="type" title="Type">
                            <div className='notification-list-wrap'>

                                <SignatureDraw />
                                
                            </div>
                            

                        </Tab>

                        <Tab eventKey="draw" title="Draw">

                        </Tab>
                        <Tab eventKey="upload" title="Upload">

                        </Tab>

                    </Tabs>
                </div>
            </div>
            <form action="">
                                    <div className="row">
                                        <div className="col-md-4">
                                        <InputField
                                    type="email"
                                    placeholder="Select date"
                                    value=""
                                    id="email"
                                    name="email"
                                    label="Date"
                                    className="form-control no-icon"
                                   
                                />
                                        </div>

                                    </div>
                                </form>
        </div>
    )
}

export default Signature