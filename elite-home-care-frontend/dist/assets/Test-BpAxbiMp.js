import{r as p,bc as S,bd as U,be as E,ac as I,j as r,bf as R,ad as C,a5 as _,al as M}from"./index-DXq5ZNWK.js";/*! *****************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */function T(e,o,s,i){function l(t){return t instanceof s?t:new s(function(u){u(t)})}return new(s||(s=Promise))(function(t,u){function c(d){try{n(i.next(d))}catch(m){u(m)}}function f(d){try{n(i.throw(d))}catch(m){u(m)}}function n(d){d.done?t(d.value):l(d.value).then(c,f)}n((i=i.apply(e,[])).next())})}function z(e,o){var s={label:0,sent:function(){if(t[0]&1)throw t[1];return t[1]},trys:[],ops:[]},i,l,t,u;return u={next:c(0),throw:c(1),return:c(2)},typeof Symbol=="function"&&(u[Symbol.iterator]=function(){return this}),u;function c(n){return function(d){return f([n,d])}}function f(n){if(i)throw new TypeError("Generator is already executing.");for(;s;)try{if(i=1,l&&(t=n[0]&2?l.return:n[0]?l.throw||((t=l.return)&&t.call(l),0):l.next)&&!(t=t.call(l,n[1])).done)return t;switch(l=0,t&&(n=[n[0]&2,t.value]),n[0]){case 0:case 1:t=n;break;case 4:return s.label++,{value:n[1],done:!1};case 5:s.label++,l=n[1],n=[0];continue;case 7:n=s.ops.pop(),s.trys.pop();continue;default:if(t=s.trys,!(t=t.length>0&&t[t.length-1])&&(n[0]===6||n[0]===2)){s=0;continue}if(n[0]===3&&(!t||n[1]>t[0]&&n[1]<t[3])){s.label=n[1];break}if(n[0]===6&&s.label<t[1]){s.label=t[1],t=n;break}if(t&&s.label<t[2]){s.label=t[2],s.ops.push(n);break}t[2]&&s.ops.pop(),s.trys.pop();continue}n=o.call(e,s)}catch(d){n=[6,d],l=0}finally{i=t=0}if(n[0]&5)throw n[1];return{value:n[0]?n[1]:void 0,done:!0}}}/*! *****************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */var g=function(){return g=Object.assign||function(o){for(var s,i=1,l=arguments.length;i<l;i++){s=arguments[i];for(var t in s)Object.prototype.hasOwnProperty.call(s,t)&&(o[t]=s[t])}return o},g.apply(this,arguments)},N=function(e){return{loading:e==null,value:e}},L=function(){return function(e,o){switch(o.type){case"error":return g(g({},e),{error:o.error,loading:!1,value:void 0});case"reset":return N(o.defaultValue);case"value":return g(g({},e),{error:void 0,loading:!1,value:o.value});default:return e}}},A=function(e){var o=e?e():void 0,s=p.useReducer(L(),N(o)),i=s[0],l=s[1],t=p.useCallback(function(){var f=e?e():void 0;l({type:"reset",defaultValue:f})},[e]),u=p.useCallback(function(f){l({type:"error",error:f})},[]),c=p.useCallback(function(f){l({type:"value",value:f})},[]);return p.useMemo(function(){return{error:i.error,loading:i.loading,reset:t,setError:u,setValue:c,value:i.value}},[i.error,i.loading,t,u,c,i.value])},O=function(e,o){var s=A(function(){return e.currentUser}),i=s.error,l=s.loading,t=s.setError,u=s.setValue,c=s.value;return p.useEffect(function(){var f=S(e,function(n){return T(void 0,void 0,void 0,function(){var d;return z(this,function(m){switch(m.label){case 0:return[3,4];case 1:return m.trys.push([1,3,,4]),[4,o.onUserChanged(n)];case 2:return m.sent(),[3,4];case 3:return d=m.sent(),t(d),[3,4];case 4:return u(n),[2]}})})},t);return function(){f()}},[e]),[c,l,i]};const F=()=>{const[e]=O(R),[o,s]=p.useState(null),[i,l]=p.useState([]),[t,u]=p.useState(""),[c,f]=p.useState(""),[n,d]=p.useState({name:"",avatarUrl:""}),[m,v]=p.useState(!1),b=U((e==null?void 0:e.uid)||"");p.useEffect(()=>{if(!(e!=null&&e.uid))return;const a=E(e.uid);return()=>{a&&a()}},[e==null?void 0:e.uid]),p.useEffect(()=>{if(!o)return;const a=I(o,h=>{l(h),e!=null&&e.uid&&C(o,e.uid)});return()=>a()},[o,e==null?void 0:e.uid]);const k=async()=>{if(!(e!=null&&e.uid)||!c)return;v(!0);const a={[e.uid]:{name:e.displayName||"Current User",avatarUrl:e.photoURL||""},[c]:{name:n.name||"Receiver",avatarUrl:n.avatarUrl||""}};try{const h=await _(e.uid,c,a);s(h),j(h,c,{name:n.name,avatarUrl:n.avatarUrl})}catch(h){console.error("Error starting chat:",h),v(!1)}},y=async()=>{if(!(!t.trim()||!o||!(e!=null&&e.uid)||!c))try{await M(o,e.uid,c,t),u("")}catch(a){console.error("Error sending message:",a)}},j=(a,h,x)=>{s(a),f(h),d({name:(x==null?void 0:x.name)||"Unknown User",avatarUrl:(x==null?void 0:x.avatarUrl)||""}),v(!1),e!=null&&e.uid&&C(a,e.uid)};function w(a){return a&&typeof a=="object"&&"toDate"in a&&typeof a.toDate=="function"?a.toDate():null}return r.jsxs("div",{className:"chat-demo",children:[r.jsx("h2",{children:"Firebase Chat Demo"}),e?r.jsxs("div",{className:"chat-container",children:[r.jsxs("div",{className:"chat-list",children:[r.jsx("h3",{children:"Your Chats"}),b.length===0?r.jsx("p",{children:"No chats yet. Start a new conversation."}):r.jsx("ul",{children:b.map(a=>{const h=a.receiverData||{},x=a.lastMessageData||{};return console.log("Chat item:",a.chat.id,"Last message:",x),r.jsx("li",{className:o===a.chat.id?"active":"",onClick:()=>j(a.chat.id,a.receiver.id,h),children:r.jsxs("div",{className:"chat-item",children:[r.jsxs("div",{className:"avatar",children:[h.avatarUrl?r.jsx("img",{src:h.avatarUrl,alt:h.name}):r.jsx("div",{className:"avatar-placeholder",children:(h.name||"User").charAt(0)}),h.isOnline&&r.jsx("span",{className:"online-indicator"})]}),r.jsxs("div",{className:"chat-info",children:[r.jsxs("div",{className:"chat-header",children:[r.jsx("h4",{children:h.name||"Unknown User"}),(a.unreadCount??0)>0&&r.jsx("span",{className:"unread-badge",children:a.unreadCount})]}),r.jsx("p",{className:"last-message",children:x&&x.text?x.text:"No messages yet"})]})]})},a.chat.id)})}),r.jsxs("div",{className:"new-chat-form",children:[r.jsx("h4",{children:"Start a New Chat"}),r.jsx("input",{type:"text",placeholder:"Receiver ID",value:c,onChange:a=>f(a.target.value)}),r.jsx("input",{type:"text",placeholder:"Receiver Name",value:n.name,onChange:a=>d({...n,name:a.target.value})}),r.jsx("input",{type:"text",placeholder:"Receiver Avatar URL (optional)",value:n.avatarUrl,onChange:a=>d({...n,avatarUrl:a.target.value})}),r.jsx("button",{onClick:k,children:"Start Chat"})]})]}),r.jsx("div",{className:"chat-messages",children:o||m?r.jsxs(r.Fragment,{children:[r.jsx("div",{className:"message-list",children:i.length===0?r.jsx("p",{className:"no-messages",children:"No messages yet. Start the conversation!"}):i.map(a=>r.jsxs("div",{className:`message ${a.senderId===e.uid?"sent":"received"}`,children:[a.fileUrl&&a.type==="image"&&r.jsx("img",{src:a.fileUrl,alt:"Shared image",className:"message-image"}),r.jsxs("p",{className:"message-text",children:[a.text,r.jsx("span",{className:"message-time",children:w(a.timestamp)?w(a.timestamp).toLocaleTimeString():""})]}),a.senderId!==e.uid&&r.jsx("span",{className:"message-status",children:a.isSeen?"Seen":"Delivered"})]},a.messageId))}),r.jsxs("div",{className:"message-input",children:[r.jsx("input",{type:"text",placeholder:"Type a message...",value:t,onChange:a=>u(a.target.value),onKeyDown:a=>a.key==="Enter"&&y()}),r.jsx("button",{onClick:y,children:"Send"})]})]}):r.jsxs("div",{className:"no-chat-selected",children:[r.jsx("p",{children:"Select a chat or start a new conversation"}),r.jsx("p",{className:"helper-text",children:"To start a new chat, use the form on the left side."})]})})]}):r.jsx("div",{className:"login-message",children:r.jsx("p",{children:"Please log in to use the chat."})}),r.jsx("style",{children:`
        .chat-demo {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }

        .chat-container {
          display: flex;
          height: 600px;
          border: 1px solid #e1e1e1;
          border-radius: 8px;
          overflow: hidden;
        }

        .chat-list {
          width: 300px;
          border-right: 1px solid #e1e1e1;
          overflow-y: auto;
          padding: 15px;
        }

        .chat-list ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .chat-item {
          display: flex;
          padding: 10px;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
        }

        .chat-item:hover,
        li.active .chat-item {
          background-color: #f5f5f5;
        }

        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          margin-right: 10px;
          position: relative;
        }

        .avatar img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background-color: #007bff;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .online-indicator {
          position: absolute;
          width: 10px;
          height: 10px;
          background-color: #4caf50;
          border-radius: 50%;
          bottom: 0;
          right: 0;
          border: 2px solid white;
        }

        .chat-info {
          flex: 1;
        }

        .chat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chat-header h4 {
          margin: 0;
          font-size: 16px;
        }

        .unread-badge {
          background-color: #ff4757;
          color: white;
          padding: 2px 6px;
          border-radius: 50%;
          font-size: 12px;
        }

        .last-message {
          margin: 5px 0 0;
          font-size: 14px;
          color: #666;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .new-chat-form {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #e1e1e1;
        }

        .new-chat-form input {
          display: block;
          width: 100%;
          padding: 8px;
          margin-bottom: 10px;
          border: 1px solid #ccc;
          border-radius: 4px;
        }

        .new-chat-form button {
          width: 100%;
          padding: 8px;
          background-color: #007bff;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .chat-messages {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .message-list {
          flex: 1;
          padding: 15px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
        }

        .message {
          max-width: 70%;
          padding: 10px;
          margin-bottom: 10px;
          border-radius: 8px;
          position: relative;
        }

        .message.sent {
          align-self: flex-end;
          background-color: #dcf8c6;
        }

        .message.received {
          align-self: flex-start;
          background-color: #f1f0f0;
        }

        .message-text {
          margin: 0;
          word-break: break-word;
        }

        .message-image {
          max-width: 100%;
          border-radius: 8px;
          margin-bottom: 5px;
        }

        .message-time {
          font-size: 11px;
          color: #999;
          margin-top: 5px;
          display: inline-block;
        }

        .message-status {
          font-size: 11px;
          color: #999;
          margin-left: 10px;
        }

        .message-input {
          display: flex;
          padding: 15px;
          border-top: 1px solid #e1e1e1;
        }

        .message-input input {
          flex: 1;
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 20px;
          margin-right: 10px;
        }

        .message-input button {
          padding: 10px 20px;
          background-color: #007bff;
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
        }

        .no-chat-selected,
        .no-messages {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #999;
        }
        
        .helper-text {
          font-size: 14px;
          color: #666;
          margin-top: 10px;
        }
      `})]})};function P(){return r.jsxs("div",{children:[r.jsx("h1",{children:"Test Page"}),r.jsx(F,{})]})}export{P as default};
