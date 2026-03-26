import { SlArrowLeft } from "react-icons/sl";
import Button from 'react-bootstrap/Button';
import { useNavigate } from 'react-router-dom';

function BackButton() {
  const navigate = useNavigate();

  return (
    <Button variant="link" className="common-back-btn"  onClick={() => navigate(-1)}>
        <div className="common-back-icon">
            <SlArrowLeft /> 
        </div>
        <span>Back</span>
   </Button>
  )
}

export default BackButton