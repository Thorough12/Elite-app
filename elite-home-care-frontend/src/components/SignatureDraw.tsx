import  { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';

const SignatureDraw = () => {
  const sigCanvas = useRef<SignatureCanvas | null>(null);
  const [penColor] = useState<string>('green');

  const clearSignature = () => {
    sigCanvas.current?.clear();
  };

  return (
    <div className="sig-wrap-main" >
      <div className="sig-wrap">
        {/* <label htmlFor="colorPicker">Choose Pen Color: </label>
        <input
          id="colorPicker"
          type="color"
          value={penColor}
          onChange={(e) => setPenColor(e.target.value)}
        /> */}
        <button onClick={clearSignature} className="ml-4 px-4 py-1 bg-red-500 text-white rounded">
          Clear
        </button>
      </div>
      <SignatureCanvas
        penColor={penColor}
        canvasProps={{ width: 1000, height: 200, className: 'sigCanvas' }}
        ref={sigCanvas}
      />
    </div>
  );
};

export default SignatureDraw;
