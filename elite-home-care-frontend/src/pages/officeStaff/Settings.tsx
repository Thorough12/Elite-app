import { Tab, Tabs } from "react-bootstrap";
import Header from "../../components/layouts/Header";
import Sidebar from "../../components/layouts/Sidebar";
import UpdateProfileTab from "../../components/UpdateProfileTab";
import ChangePasswordTab from "../../components/ChangePasswordTab";


export default function Settings() {
    return (
        <div className="wrapper">
            <Sidebar />
            <div className="main">
                <Header />
                <main className="content">
                    <div className="container-fluid">
                        <div className="appointment-sec">
                            <div className="dashboard-title">
                                <h2>Settings</h2>
                            </div>
                            <div className="ss-tab-style">


                                <Tabs
                                    defaultActiveKey="home"
                                    transition={false}
                                    id="noanim-tab-example"
                                    className="mb-3"
                                >
                                    <Tab eventKey="home" title="Update Profile">
                                        <UpdateProfileTab />
                                    </Tab>
                                    <Tab eventKey="profile" title="Change Password">
                                        <ChangePasswordTab />
                                    </Tab>

                                </Tabs>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}