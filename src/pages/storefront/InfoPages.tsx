import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ABOUT_STUDIO_IMAGE, FAQ_ENTRIES } from '../../data/mockData';
import { Breadcrumbs, Button, Input, Label, Tabs, Textarea } from '../../components/ui/Primitives';
import { cn } from '../../lib/utils';
import type { FaqEntry } from '../../types/marketplace';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'About LogoStore' },
        ]}
      />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#171717] dark:text-[#F5F5F4] [text-wrap:balance]">
            One design studio. Built on optical precision and clear ownership.
          </h1>
          <p className="mt-4 text-base text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
            LogoStore is operated directly by Zurich-based identity designer Julian Vance. Unlike open multi-vendor directories flooded with unvetted templates, every mark here is drafted, optically balanced, and stress-tested at micro and architectural scales before release.
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E5E5E5] dark:border-[#262624] bg-[#F8F8F7] dark:bg-[#171716]">
            {!imgErr ? (
              <img
                src={ABOUT_STUDIO_IMAGE}
                alt="Minimalist graphic design studio desk with grid sketchbook and color swatches"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm text-[#737373]">
                LogoStore Identity Atelier · Zurich
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-14 pt-12 border-t border-[#E5E5E5] dark:border-[#262624] grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
            01. Brand Philosophy
          </h2>
          <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
            Great identity marks outlast seasonal gradients. We focus on clean geometry, unmistakable silhouettes, and high contrast in pure monochrome first.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
            02. Quality Standards
          </h2>
          <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
            Every release includes clean bezier anchor paths, expanded strokes, CMYK/RGB/Pantone palettes, and verified AI, EPS, SVG, and PDF master deliverables.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
            03. Licensing Integrity
          </h2>
          <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
            Exclusive purchases permanently lock and delist the mark from LogoStore, issuing verifiable license records while advising buyers on regional trademark clearance.
          </p>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { navigate, startConversation, storeSettings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    setError('');
    startConversation(
      subject.trim() || `Contact inquiry from ${name.trim()}`,
      `From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`
    );
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'Contact Studio' },
        ]}
      />

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            Contact the Studio
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
            Questions about exclusive acquisition, custom typography pairing, or file deliverables? Write directly to our studio team.
          </p>

          <div className="mt-8 space-y-5 pt-6 border-t border-[#E5E5E5] dark:border-[#262624]">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#FA6D45] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-[#737373]">Direct Support Email</p>
                <p className="text-sm font-medium text-[#171717] dark:text-[#F5F5F4]">
                  {storeSettings.supportEmail}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#737373] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-[#737373]">Studio Location</p>
                <p className="text-sm font-medium text-[#171717] dark:text-[#F5F5F4]">
                  {storeSettings.studioLocation}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <Button variant="outline" size="sm" onClick={() => navigate('/faq')}>
              Browse Frequently Asked Questions
            </Button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
            {submitted ? (
              <div className="py-8 text-center">
                <h2 className="font-display text-xl font-semibold text-[#171717] dark:text-[#F5F5F4]">
                  Inquiry Received
                </h2>
                <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3]">
                  Your message has been logged in your Buyer Messages inbox. We respond within one business day.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <Button variant="primary" size="sm" onClick={() => navigate('/dashboard/messages')}>
                    View in Messages
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                    Send Another
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contact-name">Full Name</Label>
                    <Input
                      id="contact-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Clara Lindqvist"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-email">Email Address</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="clara@company.com"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="contact-subject">Subject</Label>
                  <Input
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Exclusive license transfer question"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your project or question..."
                  />
                </div>
                {error && <p className="text-xs text-[#DC2626]">{error}</p>}
                <Button type="submit" variant="primary" size="md">
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { navigate } = useStore();
  const [topic, setTopic] = useState<'All' | FaqEntry['topic']>('All');
  const [openId, setOpenId] = useState<string>(FAQ_ENTRIES[0].id);

  const visibleFaqs =
    topic === 'All' ? FAQ_ENTRIES : FAQ_ENTRIES.filter((entry) => entry.topic === topic);

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'FAQ' },
        ]}
      />

      <div className="mt-5 pb-8 border-b border-[#E5E5E5] dark:border-[#262624]">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#737373] dark:text-[#A3A3A3]">
          Clear answers covering purchasing, PayPal payments, licensing scope, downloads, and refunds.
        </p>

        <div className="mt-6">
          <Tabs<'All' | FaqEntry['topic']>
            value={topic}
            onChange={setTopic}
            options={[
              { value: 'All', label: 'All Topics' },
              { value: 'Purchasing', label: 'Purchasing' },
              { value: 'Payment', label: 'Payment' },
              { value: 'Licensing', label: 'Licensing' },
              { value: 'Downloads', label: 'Downloads' },
              { value: 'Refunds', label: 'Refunds' },
            ]}
          />
        </div>
      </div>

      <div className="mt-6 divide-y divide-[#E5E5E5] dark:divide-[#262624] border-b border-[#E5E5E5] dark:border-[#262624]">
        {visibleFaqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="py-5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : item.id)}
                className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <div>
                  <span className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">
                    {item.topic}
                  </span>
                  <h2 className="mt-0.5 text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
                    {item.question}
                  </h2>
                </div>
                <ChevronDown
                  className={cn(
                    'w-4 h-4 text-[#737373] shrink-0 transition-transform duration-150',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>
              {isOpen && (
                <p className="mt-3 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed pr-8">
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
