// The courses in the order the portal lists them. The order never depends on
// what has been read, so a course is always where it was last time.

export interface Course {
  module: string;
  href: string;
  title: string;
  // Short name for "Software IP, chapter 7".
  name: string;
  // What it covers, in one line.
  covers: string;
}

export const COURSES = {
  hkBanking: {
    module: 'hk-banking',
    href: '/hk-banking/',
    title: 'Hong Kong banking regulation',
    name: 'HK banking',
    covers: 'Banking Ordinance (Cap. 155) and the HKMA',
  },
  hkSecurities: {
    module: 'hk-securities',
    href: '/hk-securities/',
    title: 'Hong Kong securities regulation',
    name: 'HK securities',
    covers: 'Securities and Futures Ordinance and the SFC',
  },
  hkInsurance: {
    module: 'hk-insurance',
    href: '/hk-insurance/',
    title: 'Hong Kong insurance regulation',
    name: 'HK insurance',
    covers: 'Insurance Ordinance (Cap. 41) and the IA',
  },
  caBanking: {
    module: 'ca-banking',
    href: '/ca-banking/',
    title: 'Canadian banking regulation',
    name: 'Canadian banking',
    covers: 'Bank Act, OSFI and vendor contracts',
  },
  mna: {
    module: 'mna',
    href: '/mna/',
    title: 'Mergers and acquisitions',
    name: 'M&A',
    covers: 'US private asset deals, strategy to closing',
  },
  softwareIp: {
    module: 'software-ip',
    href: '/software-ip/',
    title: 'Open source and software IP',
    name: 'Software IP',
    covers: 'Copyright, patents and licences, US and Hong Kong',
  },
} satisfies Record<string, Course>;

export type CourseId = keyof typeof COURSES;

export const COURSE_FIELDS: { title: string; courses: CourseId[] }[] = [
  { title: 'Financial regulation', courses: ['hkBanking', 'hkSecurities', 'hkInsurance', 'caBanking'] },
  { title: 'Corporate and technology', courses: ['mna', 'softwareIp'] },
];
