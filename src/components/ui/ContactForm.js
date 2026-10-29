'use client';

import { ArrowUpLeft, Send } from 'lucide-react';
import { useState } from 'react';
import { whatsappUrl } from '@/lib/whatsapp';

// The site has no backend, so the form composes the enquiry and hands it to WhatsApp.
export default function ContactForm({ form }) {
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const values = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, String(value).trim()]));

    const nextErrors = {};
    if (!values.name) nextErrors.name = form.required;
    if (!values.topic) nextErrors.topic = form.required;
    if (values.phone && !/^[+\d\s()-]{7,20}$/.test(values.phone)) nextErrors.phone = form.invalidPhone;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const lines = [
      form.messageIntro,
      `${form.name}: ${values.name}`,
      values.phone && `${form.phone}: ${values.phone}`,
      `${form.topic}: ${values.topic}`,
      values.time && `${form.time}: ${values.time}`,
      values.message && `${form.message}: ${values.message}`,
    ];
    window.open(whatsappUrl(lines.filter(Boolean).join('\n')), '_blank', 'noopener,noreferrer');
  }

  function field(name) {
    return {
      id: `contact-${name}`,
      name,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    };
  }

  function error(name) {
    return errors[name] ? (
      <span className="form-error" id={`contact-${name}-error`}>
        {errors[name]}
      </span>
    ) : null;
  }

  return (
    <section className="container contact-form-section" aria-labelledby="contact-form-title">
      <div className="contact-form-intro">
        <span className="kicker">{form.kicker}</span>
        <h2 id="contact-form-title">{form.title}</h2>
        <p>{form.text}</p>
      </div>
      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="contact-name">{form.name} *</label>
          <input {...field('name')} type="text" autoComplete="name" required />
          {error('name')}
        </div>
        <div className="form-field">
          <label htmlFor="contact-phone">{form.phone}</label>
          <input {...field('phone')} type="tel" autoComplete="tel" dir="ltr" inputMode="tel" />
          {error('phone')}
        </div>
        <div className="form-field">
          <label htmlFor="contact-topic">{form.topic} *</label>
          <select {...field('topic')} defaultValue="" required>
            <option value="" disabled>
              {form.choose}
            </option>
            {form.topics.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
          {error('topic')}
        </div>
        <div className="form-field">
          <label htmlFor="contact-time">{form.time}</label>
          <select {...field('time')} defaultValue="">
            <option value="">{form.anyTime}</option>
            {form.times.map((time) => (
              <option key={time}>{time}</option>
            ))}
          </select>
        </div>
        <div className="form-field full">
          <label htmlFor="contact-message">{form.message}</label>
          <textarea {...field('message')} rows={4} maxLength={600} placeholder={form.messagePlaceholder} />
        </div>
        <div className="form-actions full">
          <button className="btn" type="submit">
            <Send size={18} />
            {form.submit}
            <ArrowUpLeft size={17} />
          </button>
          <small>{form.note}</small>
        </div>
      </form>
    </section>
  );
}
