import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  composeInquiryMessage,
  filterProjectsByCategory,
  isSafeImageUrl,
  sanitizePhoneForTel,
  sanitizePhoneForWhatsApp,
  searchProjects,
  sortByOrder,
  validateFaq,
  validateProject,
  validateService,
  validateSiteSettings,
  validateTestimonial,
} from './validation';
import {
  DEFAULT_FAQS,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from './defaults';

test('phone and WhatsApp URL builders sanitize formatting cleanly', () => {
  assert.equal(sanitizePhoneForTel('+1 (512) 555-0194'), '+15125550194');
  assert.equal(sanitizePhoneForWhatsApp('+1 (512) 555-0194'), '15125550194');
  assert.equal(buildTelUrl('+1 (512) 555-0194'), 'tel:+15125550194');
  assert.equal(
    buildWhatsAppUrl('+1 (512) 555-0194', 'Hello site owner'),
    'https://wa.me/15125550194?text=Hello%20site%20owner'
  );
  assert.equal(buildWhatsAppUrl(''), '/request-consultation');
});

test('isSafeImageUrl allows https and local /images paths while blocking unsafe schemes', () => {
  assert.equal(isSafeImageUrl('/images/hero-construction.jpg'), true);
  assert.equal(isSafeImageUrl('https://example.com/photo.jpg'), true);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:image/svg+xml,<svg/>'), false);
  assert.equal(isSafeImageUrl('http://insecure.example.com/photo.jpg'), false);
  assert.equal(isSafeImageUrl('/images/../etc/passwd'), false);
});

test('validateSiteSettings accepts default settings and rejects empty or unsafe inputs', () => {
  const valid = validateSiteSettings(DEFAULT_SITE_SETTINGS);
  assert.equal(valid.ok, true);
  assert.equal(valid.sanitized?.businessName, DEFAULT_SITE_SETTINGS.businessName);
  assert.ok((valid.sanitized?.heroImageUrls.length ?? 0) >= 1);

  const invalid = validateSiteSettings({
    ...DEFAULT_SITE_SETTINGS,
    businessName: '   ',
    heroImageUrl: 'javascript:alert(1)',
    heroImageUrls: ['javascript:alert(1)'],
    whatsappNumber: '123',
  });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.errors.businessName);
  assert.ok(invalid.errors.heroImageUrl);
  assert.ok(invalid.errors.heroImageUrls);
  assert.ok(invalid.errors.whatsappNumber);
});

test('validateProject enforces blueprint schema bounds and category enum', () => {
  const ok = validateProject({
    title: 'Bridge Pier Foundation',
    category: 'Structural',
    location: 'Riverfront',
    year: '2026',
    description: 'Deep reinforced concrete foundation works.',
    imageUrl: '/images/project-structural.jpg',
    published: true,
    sortOrder: 3,
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.sanitized?.year, '2026');

  const bad = validateProject({
    title: '',
    category: 'InvalidCategory' as never,
    location: 'Austin',
    year: '26',
    description: 'a'.repeat(601),
    imageUrl: 'javascript:void(0)',
    published: true,
    sortOrder: -1,
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.category);
  assert.ok(bad.errors.year);
  assert.ok(bad.errors.description);
  assert.ok(bad.errors.imageUrl);
  assert.ok(bad.errors.sortOrder);
});

test('validateService enforces required fields and length caps', () => {
  const ok = validateService({
    title: 'Titanium Flooring',
    categoryTag: 'Architectural Cementitious Finish',
    idealSpaces: 'Villas · Living Spaces · Boutique Hotels',
    description: 'Seamless hand-troweled architectural titanium cement finishes.',
    imageUrl: '/images/hero-architectural-floor.jpg',
    sortOrder: 2,
    active: true,
  });
  assert.equal(ok.ok, true);

  const bad = validateService({
    title: '   ',
    categoryTag: '',
    idealSpaces: '',
    description: 'x'.repeat(501),
    imageUrl: 'javascript:alert(1)',
    sortOrder: 2000,
    active: true,
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.categoryTag);
  assert.ok(bad.errors.idealSpaces);
  assert.ok(bad.errors.description);
  assert.ok(bad.errors.imageUrl);
  assert.ok(bad.errors.sortOrder);
});

test('validateTestimonial and validateFaq match Firestore blueprint constraints', () => {
  for (const review of DEFAULT_TESTIMONIALS) {
    assert.equal(validateTestimonial(review).ok, true);
  }
  const badReview = validateTestimonial({
    clientName: '',
    clientRole: '',
    projectRef: '',
    quote: 'Short',
    published: true,
    sortOrder: -5,
  });
  assert.equal(badReview.ok, false);
  assert.ok(badReview.errors.clientName);
  assert.ok(badReview.errors.quote);
  assert.ok(badReview.errors.sortOrder);

  for (const faq of DEFAULT_FAQS) {
    assert.equal(validateFaq(faq).ok, true);
  }
  const badFaq = validateFaq({
    question: 'Why?',
    answer: 'Too short',
    published: true,
    sortOrder: 1500,
  });
  assert.equal(badFaq.ok, false);
  assert.ok(badFaq.errors.question);
  assert.ok(badFaq.errors.answer);
  assert.ok(badFaq.errors.sortOrder);
});

test('gallery filtering, search, sorting, and inquiry composition behave deterministically', () => {
  const residential = filterProjectsByCategory(DEFAULT_PROJECTS, 'Residential');
  assert.equal(
    residential.length,
    DEFAULT_PROJECTS.filter((p) => p.category === 'Residential').length
  );
  assert.equal(filterProjectsByCategory(DEFAULT_PROJECTS, 'All').length, DEFAULT_PROJECTS.length);

  const boulderMatches = searchProjects(DEFAULT_PROJECTS, 'All', 'boulder');
  assert.equal(boulderMatches.length, 1);
  assert.equal(boulderMatches[0].title, 'Ridge House');
  assert.equal(searchProjects(DEFAULT_PROJECTS, 'Commercial', 'boulder').length, 0);

  const sorted = sortByOrder([
    { sortOrder: 5, name: 'B' },
    { sortOrder: 1, name: 'A' },
  ]);
  assert.equal(sorted[0].name, 'A');

  const msg = composeInquiryMessage(
    'Default hello',
    'Alex',
    '+1 512 555 0101',
    'Residential',
    'Need a 2-story home estimate'
  );
  assert.match(msg, /Alex/);
  assert.match(msg, /Residential/);
  assert.match(msg, /2-story home estimate/);
});

