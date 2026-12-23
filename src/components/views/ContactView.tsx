import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  School,
  Clock,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { OFFICIAL_CONTACT } from '../../data/seedData';
import { FeedbackSubmission } from '../../types';
import {
  PHONE_FORMAT_INSTRUCTION,
  EMAIL_FORMAT_INSTRUCTION,
  FULL_NAME_FORMAT_INSTRUCTION,
  validateZambianPhone,
  validateEmailAddress,
} from '../../utils/formValidation';

export const ContactView: React.FC = () => {
  const [senderName, setSenderName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [category, setCategory] = useState<FeedbackSubmission['category']>('General Inquiry');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<FeedbackSubmission | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let hasError = false;

    const emailCheck = validateEmailAddress(email, true);
    if (!emailCheck.valid) {
      setEmailError(emailCheck.error || EMAIL_FORMAT_INSTRUCTION);
      hasError = true;
    } else {
      setEmailError('');
    }

    const phoneCheck = validateZambianPhone(phone, false);
    if (!phoneCheck.valid) {
      setPhoneError(phoneCheck.error || PHONE_FORMAT_INSTRUCTION);
      hasError = true;
    } else {
      setPhoneError('');
    }

    if (hasError) return;

    const submission: FeedbackSubmission = {
      id: `TKT-${Math.floor(10000 + Math.random() * 90000)}`,
      senderName: senderName.trim() || 'Parent / Student',
      email: email.trim(),
      phone: phoneCheck.normalized || 'Not provided',
      category,
      subject: subject.trim() || 'Portal Inquiry',
      message: message.trim(),
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Received',
    };

    setSubmittedTicket(submission);
    setSenderName('');
    setEmail('');
    setPhone('');
    setPhoneError('');
    setEmailError('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-emerald-hero text-white relative overflow-hidden">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Mpatamatu Support &amp; Official Communications</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold">
            Contact Us &amp; Integrated Feedback Desk
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-100/90 leading-relaxed font-normal">
            For academic admissions, ECZ examination verifications, student records inquiries, or technical support, contact Systems Administrator Rodney Bwale or submit your inquiry below.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Official Contact Details Spotlight */}
        <div className="space-y-4">
          
          {/* Primary Designated Officer: Rodney Bwale */}
          <div className="p-5 sm:p-6 rounded-3xl glass-panel border-amber-400/50 dark:border-amber-500/35">
            <span className="text-[10px] uppercase font-black tracking-wider text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/60 inline-block mb-3">
              Official ICT &amp; Systems Contact
            </span>

            <div className="flex items-center gap-3.5">
              <img
                src="/assets/aistudio/Facebook_creation_AE93975F-52CB-4968-9BE3-83580C365A42_c565d725.jpeg"
                alt="Rodney Bwale - Systems Administrator & ICT Support Coordinator"
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-amber-400 shadow-md flex-shrink-0"
              />
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {OFFICIAL_CONTACT.name}
                </h3>
                <p className="text-xs text-slate-700 dark:text-sky-300 font-medium">
                  {OFFICIAL_CONTACT.role}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 pt-3 border-t border-slate-300/80 dark:border-white/15 text-xs font-semibold">
              <a
                href={`mailto:${OFFICIAL_CONTACT.email}`}
                className="flex items-center gap-2.5 p-2 rounded-xl bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <Mail className="w-4 h-4 text-sky-700 dark:text-sky-300 flex-shrink-0" />
                <span className="truncate">{OFFICIAL_CONTACT.email}</span>
              </a>

              <a
                href={`tel:${OFFICIAL_CONTACT.phone}`}
                className="flex items-center gap-2.5 p-2 rounded-xl bg-white/50 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                <Phone className="w-4 h-4 text-sky-700 dark:text-sky-300 flex-shrink-0" />
                <span className="font-mono">{OFFICIAL_CONTACT.phone}</span>
              </a>
            </div>
          </div>

          {/* School Physical Address & Campus Photo Card */}
          <div className="rounded-3xl glass-panel overflow-hidden text-xs">
            <div className="relative h-40 overflow-hidden bg-slate-950">
              <img
                src="/assets/aistudio/FB_IMG_1795070316630_3f5fbfd9.jpg"
                alt="Mpatamatu Secondary School Administration Block and campus grounds"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-2.5 bottom-2.5 px-3 py-1.5 rounded-lg glass-hero-scrim">
                <span className="text-[11px] font-bold text-amber-300">
                  Centre 050525019 · Prosperity Through Hard Work
                </span>
              </div>
            </div>
            <div className="p-5 space-y-3">
              <h4 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <School className="w-4 h-4 text-sky-700" />
                <span>Campus Address</span>
              </h4>
              <p className="text-slate-700 dark:text-white leading-relaxed">
                {OFFICIAL_CONTACT.address}
              </p>

              <div className="pt-2 border-t border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-sky-300 text-[11px] font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Admin Hours: Mon – Fri, 07:30 to 16:30 CAT</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right 2 Cols: Interactive Feedback Form */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-5 sm:p-6">
          
          {submittedTicket ? (
            /* Ticket Confirmation View */
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-200/80 dark:bg-slate-800 text-sky-700 dark:text-sky-300 flex items-center justify-center mx-auto ring-4 ring-sky-500/40">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-white">
                  Ticket Reference: {submittedTicket.id}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-2">
                  Inquiry Dispatched to Rodney Bwale
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-white max-w-md mx-auto mt-1">
                  Thank you, {submittedTicket.senderName}. Your submission regarding "{submittedTicket.subject}" has been logged and routed to our administration desk.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white/50 dark:bg-white/10 backdrop-blur-md border border-slate-300/80 dark:border-white/15 max-w-md mx-auto text-left text-xs space-y-1">
                <div><span className="font-bold">Category:</span> {submittedTicket.category}</div>
                <div><span className="font-bold">Contact Email:</span> {submittedTicket.email}</div>
                <div><span className="font-bold">Date Received:</span> {submittedTicket.createdAt}</div>
                <div><span className="font-bold">Direct Support:</span> rodneybwale@gmail.com (+260973485009)</div>
              </div>

              <button
                type="button"
                onClick={() => setSubmittedTicket(null)}
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-sky-700 hover:bg-sky-800 text-white shadow-sm"
              >
                Submit Another Inquiry
              </button>
            </div>
          ) : (
            /* Contact & Feedback Form */
            <div>
              <div className="pb-3 border-b border-slate-300/80 dark:border-white/15">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-sky-700" />
                  <span>Send an Official Inquiry or Feedback</span>
                </h3>
                <p className="text-xs text-slate-700 dark:text-white mt-0.5">
                  Direct message to Rodney Bwale &amp; School Administration
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                <p className="text-[11px] text-slate-600 dark:text-white">
                  Fields marked <strong className="text-red-600 dark:text-red-400">*</strong> are required. Follow the format instructions below each field.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                      Your Full Name <span className="text-red-600 dark:text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                    />
                    <span className="text-[10px] text-slate-600 dark:text-white mt-1 block">
                      {FULL_NAME_FORMAT_INSTRUCTION}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                      Inquiry Category <span className="text-red-600 dark:text-red-400">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white font-semibold"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Admissions">Admissions &amp; Enrollment</option>
                      <option value="ECZ Verification">ECZ Examination Verification</option>
                      <option value="Technical Support">Portal &amp; Push Notification Support</option>
                      <option value="Complaint / Suggestion">Suggestions &amp; PTA Feedback</option>
                    </select>
                    <span className="text-[10px] text-slate-600 dark:text-white mt-1 block">
                      Select the office best suited to handle your inquiry.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                      Your Email Address <span className="text-red-600 dark:text-red-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError('');
                      }}
                      placeholder="e.g. yourname@gmail.com"
                      aria-invalid={Boolean(emailError)}
                      className={`w-full px-3 py-2 text-xs rounded-xl border bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white ${
                        emailError ? 'border-red-500' : 'border-slate-300/80 dark:border-white/15'
                      }`}
                    />
                    <span className="text-[10px] text-slate-600 dark:text-white mt-1 block">
                      {EMAIL_FORMAT_INSTRUCTION}
                    </span>
                    {emailError && (
                      <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-red-700 dark:text-red-300">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{emailError}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                      Zambian Phone Number <span className="font-semibold text-slate-700 dark:text-sky-300">(Optional)</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (phoneError) setPhoneError('');
                      }}
                      onBlur={() => {
                        if (phone.trim()) {
                          const check = validateZambianPhone(phone, false);
                          setPhoneError(check.valid ? '' : check.error || PHONE_FORMAT_INSTRUCTION);
                        }
                      }}
                      placeholder="+260973485009"
                      aria-invalid={Boolean(phoneError)}
                      className={`w-full px-3 py-2 text-xs rounded-xl border bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white font-mono ${
                        phoneError ? 'border-red-500' : 'border-slate-300/80 dark:border-white/15'
                      }`}
                    />
                    <span className="text-[10px] text-slate-600 dark:text-white mt-1 block">
                      {PHONE_FORMAT_INSTRUCTION}
                    </span>
                    {phoneError && (
                      <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-red-700 dark:text-red-300">
                        <AlertCircle className="w-3 h-3 flex-shrink-0" />
                        <span>{phoneError}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Subject <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. ECZ Candidate Number Verification for Grade 12"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-white mt-1 block">
                    Enter a short summary of your request or question.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                    Your Message <span className="text-red-600 dark:text-red-400">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your inquiry, student name, class details, or question..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white"
                  />
                  <span className="text-[10px] text-slate-600 dark:text-white mt-1 block">
                    Include student full name, grade/stream, and relevant ECZ number if applicable.
                  </span>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-700 dark:text-white">
                    Direct copy will be routed to rodneybwale@gmail.com
                  </span>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
                  >
                    <Send className="w-4 h-4 text-amber-300" />
                    <span>Send Inquiry</span>
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
