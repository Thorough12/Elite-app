import{j as e,r as i,M as S,C as T,p as H,g as R,E as O,b as G,s as q,D as z,U as J,W as V,x as F,S as W,o as Z,O as K,q as Q}from"./index-DXq5ZNWK.js";import{I as X}from"./InputAutocomplete-DSUejGFG.js";function Y({firstName:o="",lastName:x="",email:d="",phoneNumber:u="",role:n="",agency_name:c=""}){const m=`${o} ${x}`.trim()||"Not provided";return e.jsxs("div",{className:"personal_information_wrap",children:[e.jsx("h3",{children:"Personal Information"}),e.jsxs("div",{className:"row",children:[e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Full name"}),e.jsx("div",{className:"input_data",children:m})]})}),e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Email address"}),e.jsx("div",{className:"input_data",children:d||"Not provided"})]})}),e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Phone number"}),e.jsx("div",{className:"input_data",children:u||"Not provided"})]})}),e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Role"}),e.jsx("div",{className:"input_data",children:n||"Not provided"})]})}),n==="Agency"&&e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Agency Name"}),e.jsx("div",{className:"input_data",children:c||"Not provided"})]})})]})]})}function ee({address:o={}}){const{street:x="",country:d="",state:u="",city:n="",postalCode:c=""}=o;return e.jsxs("div",{className:"personal_information_wrap",children:[e.jsx("h3",{children:"Residential Information"}),e.jsxs("div",{className:"row",children:[e.jsx("div",{className:"col-lg-12 col-md-12",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Address"}),e.jsx("div",{className:"input_data",children:x||"Not provided"})]})}),e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Country"}),e.jsx("div",{className:"input_data",children:d||"Not provided"})]})}),e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"State"}),e.jsx("div",{className:"input_data",children:u||"Not provided"})]})}),e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"City"}),e.jsx("div",{className:"input_data",children:n||"Not provided"})]})}),e.jsx("div",{className:"col-lg-3 col-md-6",children:e.jsxs("div",{className:"input-data_wrap",children:[e.jsx("div",{className:"label_text",children:"Postal code"}),e.jsx("div",{className:"input_data",children:c||"Not provided"})]})})]})]})}const ae=`
  .image-uploader {
    text-align: center;
  }

  .upload-area {
    border: 2px dashed #9667e0;
    padding: 30px;
    border-radius: 15px;
    background-color: #F5F3F9;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-bottom: 20px;
  }

  .upload-area.drag-active {
    background-color: #ECE0FE;
    border-color: #743CD1;
  }

  .upload-icon {
    width: 60px;
    height: 60px;
    margin-bottom: 10px;
  }

  .upload-text {
    font-size: 16px;
    color: #504E56;
    margin-bottom: 5px;
  }

  .upload-hint {
    font-size: 14px;
    color: #78718E;
    margin-bottom: 0;
  }

  .preview-container {
    margin-top: 20px;
    position: relative;
  }

  .preview-image {
    max-width: 100%;
    max-height: 250px;
    border-radius: 10px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .remove-preview {
    position: absolute;
    top: -10px;
    right: -10px;
    background-color: #fff;
    border: 1px solid #e9e5f3;
    border-radius: 50%;
    width: 25px;
    height: 25px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    color: #9667e0;
    font-size: 18px;
    line-height: 1;
  }
`,se=({show:o,onHide:x,onImageUploaded:d})=>{const[u,n]=i.useState(!1),[c,m]=i.useState(null),[f,N]=i.useState(null),[a,y]=i.useState(!1),[P,r]=i.useState(null),t=i.useRef(null);i.useEffect(()=>()=>{f&&URL.revokeObjectURL(f)},[f]),i.useEffect(()=>{o||(m(null),N(null),r(null),n(!1))},[o]);const w=i.useCallback(l=>{l.preventDefault(),l.stopPropagation(),l.type==="dragenter"||l.type==="dragover"?n(!0):l.type==="dragleave"&&n(!1)},[]),E=i.useCallback(l=>{l.preventDefault(),l.stopPropagation(),n(!1),l.dataTransfer.files&&l.dataTransfer.files[0]&&B(l.dataTransfer.files[0])},[]),U=l=>{l.preventDefault(),l.target.files&&l.target.files[0]&&B(l.target.files[0])},B=l=>{if(!l.type.match("image.*")){r("Please select an image file (JPEG, PNG, etc.)");return}if(l.size>5*1024*1024){r("File is too large. Maximum size is 5MB.");return}r(null),m(l);const p=URL.createObjectURL(l);N(p)},D=()=>{m(null),N(null)},A=()=>{var l;(l=t.current)==null||l.click()},k=async()=>{if(c){y(!0),r(null);try{const l=new FormData;l.append("file",c);const p=await H(R(O.FILE.UPLOAD),l,{headers:{"Content-Type":"multipart/form-data"}});p.isSuccess&&p.data?p.data.data&&p.data.data.image_url?(d(p.data.data.image_url),x()):r("Invalid response format from server"):r(p.error||"Failed to upload image")}catch(l){console.error("Error uploading image:",l),r("Failed to upload image. Please try again.")}finally{y(!1)}}};return e.jsxs(e.Fragment,{children:[e.jsxs(S,{show:o,onHide:x,centered:!0,children:[e.jsx(S.Header,{closeButton:!0,children:e.jsx("h3",{children:"Upload Profile Picture"})}),e.jsx(S.Body,{children:e.jsx("div",{className:"modal-row modal-form-wrap",children:e.jsxs("div",{className:"image-uploader",children:[e.jsxs("div",{className:`upload-area ${u?"drag-active":""}`,onDragEnter:w,onDragOver:w,onDragLeave:w,onDrop:E,onClick:A,children:[e.jsx("input",{ref:t,type:"file",accept:"image/*",style:{display:"none"},onChange:U}),f?e.jsxs("div",{className:"preview-container",children:[e.jsx("img",{src:f,alt:"Preview",className:"preview-image"}),e.jsx("div",{className:"remove-preview",onClick:l=>{l.stopPropagation(),D()},children:"×"})]}):e.jsxs(e.Fragment,{children:[e.jsx("img",{src:"/assets/images/imageUpload2.svg",alt:"Upload",className:"upload-icon"}),e.jsx("p",{className:"upload-text",children:"Click or drop an image here"}),e.jsx("p",{className:"upload-hint",children:"PNG, JPG or JPEG (max. 5MB)"})]})]}),P&&e.jsx("div",{className:"text-danger mb-3",children:P}),e.jsx(T,{lable:a?"Uploading...":"Upload Image",className:"w-100",onClick:k,disabled:!c||a,isSubmitting:a})]})})})]}),e.jsx("style",{children:ae})]})},le=`
  .pac-container {
    z-index: 1100 !important;
  }
  
  .profile-picture-container {
    position: relative;
    width: 120px;
    height: 120px;
    margin: 0 auto 20px;
  }
  
  .profile-picture {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #9667e0;
  }
  
  .picture-edit-button {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 35px;
    height: 35px;
    border-radius: 50%;
    background: #9667e0;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: all 0.2s ease;
  }
  
  .picture-edit-button:hover {
    background: #743CD1;
  }
`;function te({onProfileUpdate:o}){var p,M;const[x,d]=i.useState(!1),[u,n]=i.useState(!1),[c,m]=i.useState(!1),[f,N]=i.useState(!1),{user:a,updateUser:y}=G(),r=(()=>{const s=(a==null?void 0:a.address)||{};return{address:s.street||"",country:s.country||"",state:s.state||"",city:s.city||"",postalCode:s.postalCode||""}})(),t=q({initialValues:{firstName:(a==null?void 0:a.firstName)||"",lastName:(a==null?void 0:a.lastName)||"",email:(a==null?void 0:a.email)||"",phoneNumber:(a==null?void 0:a.phoneNumber)||"",role:(a==null?void 0:a.role)||"",address:r.address,country:r.country,state:r.state,city:r.city,postalCode:r.postalCode,profile_picture_url:(a==null?void 0:a.profile_picture_url)||"",agency_name:(a==null?void 0:a.agency_name)||"",dob:(a==null?void 0:a.dob)||"",lat:((p=a==null?void 0:a.address)==null?void 0:p.lat)||0,lon:((M=a==null?void 0:a.address)==null?void 0:M.lon)||0},onSubmit:async s=>{var C,v,b,_;n(!0);try{const j={first_name:s.firstName,last_name:s.lastName,phone:s.phoneNumber,dob:s.dob?s.dob:null,state:s.state,city:s.city,zipcode:s.postalCode?s.postalCode.toString():"",lat:((C=a==null?void 0:a.address)==null?void 0:C.lat)||0,lon:((v=a==null?void 0:a.address)==null?void 0:v.lon)||0,street_address:s.address,profile_picture_url:(a==null?void 0:a.profile_picture_url)||"",agency_name:s.agency_name||null},h=await z(R(O.USER.UPDATE_PROFILE),j);if(h.isSuccess){const g={street:s.address,formattedAddress:s.address,country:s.country,state:s.state,city:s.city,postalCode:s.postalCode,lat:(b=a==null?void 0:a.address)==null?void 0:b.lat,lon:(_=a==null?void 0:a.address)==null?void 0:_.lon},I={...a,firstName:s.firstName,lastName:s.lastName,email:s.email,phoneNumber:s.phoneNumber,role:s.role,address:g,profile_picture_url:(a==null?void 0:a.profile_picture_url)||"",agency_name:s.agency_name||null};await y(I),o&&o(),E()}else console.log("Error updating profile:",h.error)}catch(j){console.error("Error updating profile:",j)}finally{n(!1)}}}),w=()=>d(!0),E=()=>d(!1),U=()=>m(!0),B=()=>m(!1),D=async s=>{var C,v,b,_,j,h,g;try{const I={first_name:(a==null?void 0:a.firstName)||"",last_name:(a==null?void 0:a.lastName)||"",phone:(a==null?void 0:a.phoneNumber)||"",dob:a!=null&&a.dob?a==null?void 0:a.dob:null,state:((C=a==null?void 0:a.address)==null?void 0:C.state)||"",city:((v=a==null?void 0:a.address)==null?void 0:v.city)||"",zipcode:(b=a==null?void 0:a.address)!=null&&b.postalCode?parseInt((_=a==null?void 0:a.address)==null?void 0:_.postalCode):0,lat:((j=a==null?void 0:a.address)==null?void 0:j.lat)||0,lon:((h=a==null?void 0:a.address)==null?void 0:h.lon)||0,street_address:((g=a==null?void 0:a.address)==null?void 0:g.street)||"",profile_picture_url:s},L=await z(R(O.USER.UPDATE_PROFILE),I);if(L.isSuccess){const $={...a,profile_picture_url:s};await y($),o&&o()}else console.log("Error updating profile picture:",L.error);N(!1)}catch(I){console.error("Error updating profile picture:",I)}},A=()=>{N(!0)},k=s=>{const C=s.address_components||[];let v="",b="",_="",j="";C.forEach(h=>{const g=h.types;g.includes("country")?v=h.long_name:g.includes("administrative_area_level_1")?b=h.long_name:g.includes("locality")||g.includes("administrative_area_level_2")?_=h.long_name:g.includes("postal_code")&&(j=h.long_name)}),t.setValues({...t.values,address:s.formatted_address||"",country:v,state:b,city:_,postalCode:j})},l=(a==null?void 0:a.profile_picture_url)||"";return e.jsxs(e.Fragment,{children:[e.jsx("button",{className:"edit_button",onClick:w,children:e.jsx(J,{})}),e.jsxs(S,{show:x,onHide:E,centered:!0,children:[e.jsx(S.Header,{closeButton:!0,children:e.jsx("h3",{children:"Edit Profile"})}),e.jsx(S.Body,{children:e.jsx("div",{className:"modal-row modal-form-wrap",children:e.jsxs("form",{onSubmit:t.handleSubmit,children:[e.jsxs("div",{className:"profile-picture-container",children:[e.jsx("img",{src:f||!l?"/assets/images/default.png":l,alt:"Profile",className:"profile-picture",onError:A}),e.jsx("div",{className:"picture-edit-button",onClick:U,children:e.jsx(V,{})})]}),e.jsxs("div",{className:"row",children:[e.jsx("div",{className:"col-md-6",children:e.jsx(F,{type:"text",placeholder:"Enter first name",value:t.values.firstName,id:"firstName",name:"firstName",label:"First Name",className:"form-control no-icon",onChange:t.handleChange,onBlur:t.handleBlur})}),e.jsx("div",{className:"col-md-6",children:e.jsx(F,{type:"text",placeholder:"Enter last name",value:t.values.lastName,id:"lastName",name:"lastName",label:"Last Name",className:"form-control no-icon",onChange:t.handleChange,onBlur:t.handleBlur})}),e.jsx("div",{className:"col-md-6",children:e.jsx(F,{type:"email",placeholder:"Enter email address",value:t.values.email,id:"email",name:"email",label:"Email Address",className:"form-control no-icon",onChange:t.handleChange,onBlur:t.handleBlur})}),e.jsx("div",{className:"col-md-6",children:e.jsx(F,{type:"tel",placeholder:"Enter phone number",value:t.values.phoneNumber,id:"phoneNumber",name:"phoneNumber",label:"Phone Number",className:"form-control no-icon",onChange:t.handleChange,onBlur:t.handleBlur})}),(a==null?void 0:a.role)==="Agency"&&e.jsx("div",{className:"col-md-6",children:e.jsx(F,{type:"text",placeholder:"Enter agency name",value:t.values.agency_name,id:"agency_name",name:"agency_name",label:"Agency Name",className:"form-control no-icon",onChange:t.handleChange,onBlur:t.handleBlur})}),e.jsx("div",{className:"col-md-6",children:e.jsx(X,{placeholder:"Enter address",value:t.values.address,id:"address",name:"address",label:"Address",onChange:s=>t.setFieldValue("address",s.target.value),onBlur:t.handleBlur,onPlaceSelected:k,storePlaceData:!0})})]}),e.jsx(T,{lable:"Save",className:"w-100",type:"submit",isSubmitting:u})]})})})]}),e.jsx(se,{show:c,onHide:B,onImageUploaded:D}),e.jsx("style",{children:le})]})}function oe(){const{user:o,refreshUser:x}=G(),{firstName:d,lastName:u,email:n,phoneNumber:c,role:m,address:f,profile_picture_url:N,gender:a,agency_name:y}=o||{},[P,r]=i.useState(!1),t=`${d||""} ${u||""}`.trim()||"User",w=()=>{r(!0)},E=async()=>{try{await x()}catch(U){console.error("Error refreshing user data:",U)}};return e.jsxs("div",{className:"wrapper",children:[e.jsx(W,{}),e.jsxs("div",{className:"main",children:[e.jsx(Z,{}),e.jsx("main",{className:"content",children:e.jsx("div",{className:"container-fluid",children:e.jsx("div",{className:"dashboard-left",children:e.jsxs("div",{className:"profile-card-wrapper",children:[e.jsx("div",{className:"profile-card-banner"}),e.jsxs("div",{className:"profile-card-content",children:[e.jsxs("div",{className:"edit-profile-head",children:[e.jsxs("div",{className:"profile-photo-w",children:[e.jsx("div",{className:"profile-photo",children:e.jsx("img",{src:P||!N?K(a||""):N,alt:"profile",onError:w,height:150,width:150})}),e.jsxs("h3",{children:[t," ",e.jsx("span",{children:m||""})]})]}),e.jsx(te,{onProfileUpdate:E})]}),e.jsxs("div",{className:"profile-details-w",children:[e.jsx(Y,{firstName:d,lastName:u,email:n,phoneNumber:c,role:m,agency_name:y}),e.jsx(ee,{address:f})]})]})]})})})}),e.jsx(Q,{})]})]})}export{oe as default};
