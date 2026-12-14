import { useState } from 'react';
import { api } from '../lib/api.js';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });

    try {
      const res = await api.contact.submit(form);
      setStatus({ type: 'success', text: res.message || 'Message sent!' });
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Failed to send message' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-[#3E3A38] bg-[#191A1D] px-6 py-24 sm:px-10 md:px-12"
    >
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#DC6C57] uppercase">
            Contact
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#F2EFE9]">
            Let&apos;s Build Something Meaningful.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#B8B3AD]">
            Have a project, collaboration, or engineering challenge in mind? Send a message and
            I&apos;ll respond shortly.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-[#3E3A38] bg-[#141517] p-6 sm:p-8 lg:col-span-3"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#F0EDE8]">
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                className="mt-1.5 w-full border border-[#3E3A38] bg-[#1D1E21] px-3.5 py-2.5 text-sm text-[#F2EFE9] placeholder:text-[#8E8983] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#F0EDE8]">
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="jane@example.com"
                className="mt-1.5 w-full border border-[#3E3A38] bg-[#1D1E21] px-3.5 py-2.5 text-sm text-[#F2EFE9] placeholder:text-[#8E8983] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="block text-xs font-medium text-[#F0EDE8]">
              Subject
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              value={form.subject}
              onChange={handleChange}
              placeholder="Project inquiry"
              className="mt-1.5 w-full border border-[#3E3A38] bg-[#1D1E21] px-3.5 py-2.5 text-sm text-[#F2EFE9] placeholder:text-[#8E8983] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-medium text-[#F0EDE8]">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              required
              value={form.message}
              onChange={handleChange}
              placeholder="Tell me about your project..."
              className="mt-1.5 w-full border border-[#3E3A38] bg-[#1D1E21] px-3.5 py-2.5 text-sm text-[#F2EFE9] placeholder:text-[#8E8983] outline-none transition-colors duration-200 focus:border-[#DC6C57]"
            />
          </div>

          {status.text && (
            <p
              className={`border px-4 py-2.5 text-xs font-medium ${
                status.type === 'success'
                  ? 'border-[#DC6C57]/55 bg-[#DC6C57]/15 text-[#F2EFE9]'
                  : 'border-rose-500/35 bg-rose-950/30 text-rose-300'
              }`}
            >
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer border border-[#3E3A38] bg-[#F2EFE9] px-6 py-3 font-mono text-[11px] font-normal tracking-[0.14em] text-[#141517] uppercase transition-colors duration-200 hover:border-[#DC6C57] hover:bg-[#DC6C57] hover:text-[#141517] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </section>
  );
}
