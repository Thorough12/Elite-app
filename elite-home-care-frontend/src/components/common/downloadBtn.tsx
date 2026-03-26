import { FiDownload } from "react-icons/fi";
import Button from 'react-bootstrap/Button';

function DownloadButton() {
  return (
    <Button variant="link" className="download-btn"> 
        <FiDownload />  
   </Button>
  )
}

export default DownloadButton