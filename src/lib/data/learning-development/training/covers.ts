// Sample cover photos (Unsplash) for the seeded catalogue, by training id. A training with its own banner keeps it;
// ids not listed here (and anything created later without a banner) get the category-tinted cover.
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=640&q=70&auto=format&fit=crop`;

const COVERS: Record<string, string> = {
	't-1': photo('1521791136064-7986c2920216'),
	't-2': photo('1551288049-bebda4e38f71'),
	't-3': photo('1552664730-d307ca884978'),
	't-5': photo('1486312338219-ce68d2c6f44d'),
	't-6': photo('1565043589221-1a6fd9ae45c7'),
	't-7': photo('1531482615713-2afd69097998'),
	't-8': photo('1556761175-b413da4baf72'),
	't-9': photo('1600880292203-757bb62b4baf'),
	't-10': photo('1484480974693-6ca0a78fb36b'),
	't-11': photo('1556745757-8d76bdb6984b'),
	't-12': photo('1550751827-4bd374c3f58b'),
	't-14': photo('1542744173-8e7e53415bb0'),
	't-15': photo('1588196749597-9ff075ee6b5b'),
	't-16': photo('1475721027785-f74eccf877e2'),
	't-17': photo('1515378791036-0648a3ef77b2'),
	't-18': photo('1581091226825-a6a2a5aee158'),
	't-19': photo('1589829545856-d10d557cf95f'),
	't-20': photo('1460925895917-afdab827c52f'),
	't-21': photo('1517245386807-bb43f82c33c4'),
	't-22': photo('1573497019940-1c28c88b4f3e'),
	't-23': photo('1454165804606-c3d57bc86b40'),
	't-24': photo('1544367567-0f2fcb009e0b'),
	't-30': photo('1506126613408-eca07ce68773'),
	't-31': photo('1434030216411-0b793f4b4173'),
	't-32': photo('1540317580384-e5d43616b9aa'),
	't-33': photo('1504384308090-c894fdcc538d'),
	't-34': photo('1559136555-9303baea8ebd'),
	't-36': photo('1571019613454-1cb2f99b2d8b'),
	't-37': photo('1553877522-43269d4ea984'),
	't-39': photo('1522202176988-66273c2fd55f'),
	't-40': photo('1581092160562-40aa08e78837')
};

/** The picture on a training's cover: its own banner, else the sample photo, else '' (tinted cover) */
export const coverOf = (t: { id: string; kind: string; banner?: string }) => (t.kind === 'elearning' && t.banner) || COVERS[t.id] || '';
