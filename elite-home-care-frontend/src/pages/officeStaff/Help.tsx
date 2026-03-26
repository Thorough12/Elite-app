import Header from "../../components/layouts/Header";
import Sidebar from "../../components/layouts/Sidebar"; 
import InputField from "../../components/common/InputField";
import CustomButton from "../../components/common/CustomButton";


export default function Help() {
    return (
        <div className="wrapper">
            <Sidebar />
            <div className="main">
                <Header />
                <main className="content">
                    <div className="container-fluid">
                        <div className="appointment-sec">
                            <div className="dashboard-title">
                                <h2>Help</h2>
                            </div>
                             
                            <form>
                                <div className="update-profile-w-row-w">
                                    <div className="update-profile-w-row">
                                        <h3>How we can help?</h3>
                                        <div className="row">
                                            <div className="col-md-12"> 
                                                <InputField
                                                    type="text"
                                                    placeholder="Enter your title here"
                                                    value=""
                                                    id="topic"
                                                    name="topic"
                                                    label="Topic" 
                                                    className="form-control no-icon"
                                                />
                                            </div>
                                            <div className="col-md-12">
                                                <div className="form-group position-relative">
                                                    <label>Explain the problem</label>
                                                    <textarea name="" id="" className="form-control cs-textarea" placeholder="Type your query here"></textarea>
                                                </div>
                                            </div>
                                            <div className="col-md-12"> 
                                                <CustomButton
                                                    lable="Save Changes" 
                                                    type="submit"
                                                />
                                            </div>

                                        </div>
                                    </div>
                                </div> 
                            </form>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}