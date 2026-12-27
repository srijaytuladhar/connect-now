import type { ProfileData } from '@/types';

export interface DemoUser {
  id: string;
  email: string;
  profile: Omit<ProfileData, 'updatedAt'>;
}

/** A sample card from assets/cards, drawn by scripts/demo-cards.py. */
const card = (name: string) => ({ uri: `bundled:${name}`, width: 1050, height: 600 });

/** A sample profile photo from assets/photos. */
const photo = (name: string, width: number, height: number) => ({
  uri: `bundled:${name}`,
  width,
  height,
});

// Ready-made people for trying the app without signing up. Only years were given for the
// dates, so each period starts in January and ends in December.
export const DEMO_USERS: DemoUser[] = [
  {
    id: 'demo-srijay',
    email: 'srijay@demo.test',
    profile: {
      fullName: 'Srijay Tuladhar',
      title: 'Senior Software Engineer',
      address: '',
      workplace: 'Fonepay',
      email: 'srijay@demo.test',
      phone: '+977 9800000001',
      photo: photo('srijay-photo', 378, 484),
      officeCard: { front: card('srijay-front'), back: card('srijay-back') },
      yearsOfExperience: 5,
      experience: [
        {
          id: 'srijay-fonepay',
          company: 'Fonepay',
          jobTitle: 'Senior Software Engineer',
          description:
            'Builds and maintains software for digital payment services, reviews code and mentors other engineers.',
          startDate: '2021-01-01',
          endDate: null,
          current: true,
        },
      ],
      education: [
        {
          id: 'srijay-masters',
          institution: 'University of Wolverhampton',
          degree: "Master's degree",
          startDate: '2022-01-01',
          endDate: '2024-12-31',
          current: false,
        },
        {
          id: 'srijay-bsc',
          institution: 'University of Wolverhampton',
          degree: 'BSc (Hons) Computer Science',
          startDate: '2017-01-01',
          endDate: '2021-12-31',
          current: false,
        },
      ],
    },
  },
  {
    id: 'demo-kumar',
    email: 'kumar@demo.test',
    profile: {
      fullName: 'Kumar Tamang',
      title: 'Finance Manager',
      address: '',
      workplace: 'Possible Health',
      email: 'kumar@demo.test',
      phone: '+977 9800000002',
      photo: photo('kumar-photo', 640, 640),
      officeCard: { front: card('kumar-front'), back: card('kumar-back') },
      yearsOfExperience: 5,
      experience: [
        {
          id: 'kumar-possible',
          company: 'Possible Health',
          jobTitle: 'Finance Manager',
          startDate: '2021-01-01',
          endDate: null,
          current: true,
        },
      ],
      education: [
        {
          id: 'kumar-kings',
          institution: "King's College",
          degree: "Master's degree",
          startDate: '2022-01-01',
          endDate: '2024-12-31',
          current: false,
        },
      ],
    },
  },
];
