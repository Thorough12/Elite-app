import { ImagePath } from "../../theme/ImagePath"


function AuthRight() {
  return (
   <div className="auth-img-wrap">
      <div className="auth-right-logo">
        <img src={ImagePath.authRightLogo} alt="" />
      </div>
   </div>
  )
}

export default AuthRight