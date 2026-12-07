// Sample engagement content until L&D adds its own
import type { Circular, Faq, Gift, Quote } from './types';

export const seedGifts = (): Gift[] => [
	{ id: 'g-1', name: 'Insulated bottle', description: 'Steel bottle with the group logo.', stock: 30, points: 100, active: true },
	{ id: 'g-2', name: 'Desk organiser', description: 'Wooden organiser for pens, cards and notes.', stock: 35, points: 150, active: true },
	{ id: 'g-3', name: 'Bookshop voucher', description: 'Voucher for books of your choice, up to 2,000 BDT.', stock: 12, points: 300, active: true },
	{ id: 'g-4', name: 'Early finish pass', description: 'Leave two hours early on a day agreed with your manager.', stock: 8, points: 500, active: true }
];

export const seedFaqs = (): Faq[] => [
	{ id: 'faq-1', question: 'How do I earn learning points?', answer: 'Every e-learning course gives its points when you complete it. You can see them under Achievements.', order: 1, active: true },
	{ id: 'faq-2', question: 'I need more time for a course. What do I do?', answer: 'Open the course and choose Request more time. L&D replies, and an approval moves your due date.', order: 2, active: true },
	{ id: 'faq-3', question: 'Where do I find my certificates?', answer: 'Achievements › Certificates. Download prints the certificate; choose Save as PDF to keep a copy.', order: 3, active: true },
	{ id: 'faq-4', question: 'Can I ask for a training that is not in the catalogue?', answer: 'Yes: while a TNA cycle is open, add it under Additional in My MDP, with a title, In-house or External, and why you need it.', order: 4, active: true }
];

export const seedCirculars = (today: string): Circular[] => [
	{ id: 'cir-1', title: 'Mandatory safety refresher', body: 'All staff must complete the workplace safety refresher by the end of the month.', category: 'Circular', audience: { departments: [], categories: [], designations: [] }, at: `${today}T08:00:00.000Z`, active: true },
	{ id: 'cir-2', title: 'Customer service workshop for Sales', body: 'A two-session live workshop for the sales team starts next month. Watch for your invitation.', category: 'Announcement', audience: { departments: ['Sales'], categories: [], designations: [] }, at: `${today}T07:00:00.000Z`, active: true },
	{ id: 'cir-3', title: 'Chemical handling drill', body: 'Factory staff: a spill-response drill is planned for this week. Review the response guide in the Library.', category: 'Circular', audience: { departments: ['Factory'], categories: [], designations: [] }, link: '/learning-development/learn/library', at: `${today}T06:00:00.000Z`, active: true }
];

export const seedQuotes = (): Quote[] => [
	{ id: 'q-1', text: 'My Lord, increase me in knowledge.', author: 'Quran 20:114', active: true },
	{ id: 'q-2', text: 'Allah will raise those of you who believe, and those given knowledge, by degrees.', author: 'Quran 58:11', active: true },
	{ id: 'q-3', text: 'Are those who know equal to those who do not know?', author: 'Quran 39:9', active: true },
	{ id: 'q-4', text: 'Read, in the name of your Lord who created.', author: 'Quran 96:1', active: true },
	{ id: 'q-5', text: 'Seeking knowledge is an obligation upon every Muslim.', author: 'Sunan Ibn Majah 224', active: true },
	{ id: 'q-6', text: 'Whoever takes a path seeking knowledge, Allah will make easy for him a path to Paradise.', author: 'Sahih Muslim 2699', active: true },
	{ id: 'q-7', text: 'The best of you are those who learn the Quran and teach it.', author: 'Sahih al-Bukhari 5027', active: true },
	{ id: 'q-8', text: 'Convey from me, even if it is a single verse.', author: 'Sahih al-Bukhari 3461', active: true },
	{ id: 'q-9', text: 'The superiority of the scholar over the worshipper is like the superiority of the full moon over the rest of the stars.', author: 'Sunan Abi Dawud 3641', active: true },
	{ id: 'q-10', text: 'Make things easy and do not make them difficult.', author: 'Sahih al-Bukhari 69', active: true }
];
