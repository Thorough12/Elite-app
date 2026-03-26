/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthRight from '../../components/common/AuthRight';
import React, { useEffect, useRef, useState } from 'react';
import CustomButton from '../../components/common/CustomButton';
import { post } from '../../utils/apiUtils';
import { ENDPOINTS, getApiUrl } from '../../config/api';
import toast from 'react-hot-toast';
import SEO from '../../components/common/SEO';
import { VerifyResponse } from '../../services/authService';
import useAuthStore from '../../stores/useAuthStore';

const VerificationCode = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(''));
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timer, setTimer] = useState(300); // 5 minutes in seconds
  const [canResend, setCanResend] = useState(false);
  const [verificationType, setVerificationType] = useState<string>('');

  const authStore = useAuthStore.getState();
  // Timer effect
  useEffect(() => {
    if (timer > 0 && !canResend) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
    if (timer === 0 && !canResend) {
      setCanResend(true);
    }
  }, [timer, canResend]);

  const handleResend = async () => {
    if (!sessionId) {
      toast.error('No verification session found. Please register again.');
      return;
    }
    setCanResend(false);
    setTimer(300); // Reset timer
    try {
      await post<any>(getApiUrl(ENDPOINTS.AUTH.RESEND_OTP), {
        session: sessionId,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to resend code';
      toast.error(errorMessage);
    }
  };

  // Get session ID from sessionStorage on component mount
  useEffect(() => {
    // Check query params for type and session
    const params = new URLSearchParams(location.search);
    const type = params.get('type') || '';
    const sessionParam = params.get('session');
    setVerificationType(type);

    if (type === 'forgot' && sessionParam) {
      setSessionId(sessionParam);
      sessionStorage.setItem('reset-password-session', sessionParam);
    } else {
      // Registration flow
      const session = sessionStorage.getItem('verification-session');
      setSessionId(session);
      if (!session) {
        toast.error('No verification session found. Please register again.');
        navigate('/auth/register');
      }
    }
  }, [location.search, navigate]);

  const handleChange = (value: string, index: number) => {
    if (/^\d$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Move focus to the next input
      if (index < inputRefs.current.length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    } else if (value === '') {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === 'Backspace' && otp[index] === '') {
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);
    if (pasted.length === 0) return;
    const updated = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      updated[i] = pasted[i];
    }
    setOtp(updated);
    const nextIndex = pasted.length < 6 ? pasted.length : 5;
    inputRefs.current[nextIndex]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sessionId) {
      toast.error('No verification session found. Please try again.');
      return;
    }

    const otpValue = otp.join('');

    // Validate OTP is complete
    if (otpValue.length !== 6) {
      toast.error('Please enter the complete verification code');
      return;
    }

    setIsSubmitting(true);

    try {
      // Use different endpoint for forgot password verification
      let verifyUrl = getApiUrl(ENDPOINTS.AUTH.VERIFY_OTP);
      if (verificationType === 'forgot') {
        verifyUrl = getApiUrl(ENDPOINTS.AUTH.VERIFY_RESET_OTP);
      }
      const { isSuccess, data } = await post<VerifyResponse>(verifyUrl, {
        session: sessionId,
        otp: otpValue,
      });

      if (isSuccess) {
        toast.success(data?.message || 'Verification successful');
        if (verificationType === 'forgot') {
          // Redirect to reset password page with session
          setTimeout(() => {
            navigate(`/auth/reset-password?session=${sessionId}`);
          }, 500);
        } else {
          // Registration flow: login and redirect to dashboard
          if (data) {
            const login = useAuthStore.getState().login;
            const nameParts = data?.data.full_name.split(' ');
            const firstName = nameParts[0] || '';
            const lastName =
              nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

            login(
              {
                id: data.data.user_id,
                email: data.data.email,
                firstName: firstName,
                lastName: lastName,
                gender: data.data.gender,
                agency_name: data.data.agency_name,
                address: {
                  city: data.data.city,
                  state: data.data.state,
                  country: data.data.country,
                  street: data.data.address,
                  postalCode: data.data.zipcode,
                },
                profile_picture_url: data.data.profile_picture_url || '',
                phoneNumber: data.data.phone,
                role: data.data.role.toString(),
              },
              '',
              true
            );
            await authStore.refreshUser();

            sessionStorage.removeItem('verification-session');
            const role = data.data.role?.toLocaleLowerCase();
            let url = '';
            if (role === 'agency') {
              url = '/agency/dashboard';
            } else if (role === '2') {
              url = '/officestaff/dashboard';
            } else {
              url = '/dashboard';
            }
            setTimeout(() => {
              navigate(url, { replace: true });
            }, 1000);
          }
        }
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'An unexpected error occurred';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SEO
        title="Verify Account"
        description="Verify your Elite Home Healthcare account with the verification code sent to your email."
        keywords="verification code, account verification, elite home healthcare, healthcare services"
      />
      <div className="auth-wrapper-main">
        <div className="auth-wrapper">
          <div className="row gx-0 align-items-center">
            <div className="col-lg-7 auth-form-col">
              <div className="form-wrapper">
                <h1>Enter the verification code</h1>
                <form onSubmit={handleSubmit}>
                  <div className="code-w">
                    <label>Verification code</label>
                    <div
                      className="otp-wrapper"
                      style={{
                        display: 'flex',
                        gap: '10px',
                        justifyContent: 'center',
                        flexWrap: 'nowrap',
                      }}
                    >
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={e => handleChange(e.target.value, index)}
                          onKeyDown={e => handleKeyDown(e, index)}
                          onPaste={index === 0 ? handlePaste : undefined}
                          ref={el => {
                            inputRefs.current[index] = el;
                          }}
                          className="otp-input"
                          style={{
                            width: '45px',
                            height: '55px',
                            textAlign: 'center',
                            fontSize: '20px',
                            border: '0.5px solid #D2CEDA',
                            borderRadius: '17px',
                            margin: '0 5px',
                          }}
                        />
                      ))}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        minHeight: 40,
                        marginTop: 10,
                      }}
                    >
                      {canResend ? (
                        <button
                          type="button"
                          onClick={handleResend}
                          className="btn p-0"
                          style={{
                            color: '#6c63ff',
                            textDecoration: 'underline',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                            fontWeight: 600,
                            fontSize: 16,
                            letterSpacing: 0.2,
                            transition: 'color 0.2s',
                          }}
                          onMouseOver={e =>
                            (e.currentTarget.style.color = '#4b3bbd')
                          }
                          onMouseOut={e =>
                            (e.currentTarget.style.color = '#6c63ff')
                          }
                        >
                          Resend Code
                        </button>
                      ) : (
                        <span style={{ color: '#888', fontSize: 15 }}>
                          It will expire shortly, so enter it soon
                          <br />
                          <span
                            style={{
                              fontWeight: 600,
                              color: '#6c63ff',
                              fontSize: 16,
                            }}
                          >
                            {`Time left: ${Math.floor(timer / 60)}:${(
                              timer % 60
                            )
                              .toString()
                              .padStart(2, '0')}`}
                          </span>
                        </span>
                      )}
                    </div>
                    <CustomButton
                      lable="Verify"
                      type="submit"
                      isSubmitting={isSubmitting}
                      disabled={otp.some(digit => digit === '')}
                    />
                  </div>
                </form>
                <div className="bottom-text">
                  Already have an account? <Link to="/auth/login">Login</Link>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <AuthRight />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VerificationCode;
