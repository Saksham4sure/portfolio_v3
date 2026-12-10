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
      className="border-t border-[#DCD8D0] bg-[#EAE7E0]/45 px-6 py-24 sm:px-10 md:px-12"
    >
      <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-mono text-[11px] font-normal tracking-[0.18em] text-[#C47A50] uppercase">
            Contact
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#202326]">
            Let&apos;s Build Something Meaningful.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#696761]">
            Have a project, collaboration, or engineering challenge in mind? Send a message and
            I&apos;ll respond shortly.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-[#DCD8D0] bg-[#F2F0EB] p-6 sm:p-8 lg:col-span-3"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#202326]">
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
                className="mt-1.5 w-full border border-[#DCD8D0] bg-[#F2F0EB] px-3.5 py-2.5 text-sm text-[#202326] outline-none transition-colors duration-200 focus:border-[#C47A50]"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#202326]">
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
                className="mt-1.5 w-full border border-[#DCD8D0] bg-[#F2F0EB] px-3.5 py-2.5 text-sm text-[#202326] outline-none transition-colors duration-200 focus:border-[#C47A50]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="block text-xs font-medium text-[#202326]">
              Subject
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              value={form.subject}
              onChange={handleChange}
              placeholder="Project inquiry"
              className="mt-1.5 w-full border border-[#DCD8D0] bg-[#F2F0EB] px-3.5 py-2.5 text-sm text-[#202326] outline-none transition-colors duration-200 focus:border-[#C47A50]"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-medium text-[#202326]">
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
              className="mt-1.5 w-full border border-[#DCD8D0] bg-[#F2F0EB] px-3.5 py-2.5 text-sm text-[#202326] outline-none transition-colors duration-200 focus:border-[#C47A50]"
            />
          </div>

          {status.text && (
            <p
              className={`border px-4 py-2.5 text-xs font-medium ${
                status.type === 'success'
                  ? 'border-[#C47A50]/45 bg-[#DDA987]/20 text-[#202326]'
                  : 'border-rose-600/30 bg-rose-50 text-rose-700'
              }`}
            >
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="cursor-pointer bg-[#191A19] px-6 py-3 font-mono text-[11px] font-normal tracking-[0.14em] text-[#F2F0EB] uppercase transition-colors duration-200 hover:bg-[#C47A50] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </section>
  );
}
