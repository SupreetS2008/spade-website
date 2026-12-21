// Single source of truth for SPADE site copy.
// Everything here comes from the club's own files (NSO application, constitution draft,
// Project 1 timeline and shared dimensions, weekly meeting notes). Nothing invented.
export const club = {
  short: 'SPADE',
  long: 'Student Project Association for Developing Engineers',
  school: 'Texas A&M University',
  mission:
    'The mission of SPADE is to empower Texas A&M students of all majors and experience levels through structured, hands-on project development. By combining dedicated student mentorship and cross-disciplinary collaboration, we provide an inclusive environment where students can bridge the gap between conceptual knowledge and real-world execution.',
  discord: 'https://discord.gg/8syYUGHm',
}

// Meeting types, from the constitution's "Organization activities and operations"
export const process = [
  { rank: 'A', suit: '♠', title: 'Concept', text: 'Technical concept meetings cover the knowledge, tools and training a project needs.' },
  { rank: 'K', suit: '♠', title: 'Training', text: 'Members get trained on the physical and software tools needed to complete the project.' },
  { rank: 'Q', suit: '♠', title: 'Design', text: 'The project is simulated in an online environment to finalize execution plans.' },
  { rank: 'J', suit: '♠', title: 'Build', text: 'Training gets applied to execute the project.' },
  { rank: '10', suit: '♠', title: 'Evaluation', text: 'Project execution is assessed after completion.' },
]

export const marqueeWords = ['CONCEPT', '♠', 'TRAINING', '♠', 'DESIGN', '♠', 'BUILD', '♠', 'EVALUATION', '♠']

// Project 1: RC Truck with Robotic Arm (SHARED_DIMENSIONS, ProjectTimeline, folder names)
export const projects = [
  {
    id: 'rc-truck',
    name: 'RC Truck',
    blurb: 'The truck chassis for Project 1, with a dedicated deck for the robotic arm.',
    specs: [
      ['Length', '34.5 in'], ['Width', '18.0 in'], ['Wheelbase', '23.0 in'],
      ['Track', '15.0 in'], ['Tires', '6.75 × 3.0 in'], ['Clearance', '2.25 in'],
    ],
  },
  {
    id: 'robotic-arm',
    name: 'Robotic Arm',
    blurb: 'A tension-driven, 5-DOF robotic arm mounted on the truck’s arm deck.',
    specs: [
      ['DOF', '5'], ['Drive', 'Tension-driven'], ['Arm deck', '8 × 11 in'], ['Deck height', '6.0 in'],
    ],
  },
]

export const timeline = [
  { phase: '01', title: 'Initial Planning', due: 'Nov 1, 2026' },
  { phase: '02', title: 'Design', due: 'Nov 30, 2026' },
  { phase: '03', title: 'Execution', due: 'Dec 15, 2026' },
  { phase: '04', title: 'Testing', due: 'Jan 1, 2027' },
  { phase: '05', title: 'Finalization', due: 'Jan 1, 2027' },
]

// Officers, from the weekly meeting notes.
// Emails: only Aaron's appears in the club files (Profesor outreach.xlsx). Add the rest here.
export const officers: { rank: string; name: string; role: string; email?: string }[] = [
  { rank: 'A', name: 'Efrain Maldonado', role: 'President' },
  { rank: 'K', name: 'Aaron Wolf', role: 'Vice President', email: 'AaronWolf@tamu.edu' },
  { rank: 'Q', name: 'Avery Gruschkus', role: 'Treasurer' },
  { rank: 'J', name: 'Nhat Nguyen', role: 'Technical Director' },
]

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'process', label: 'How we work' },
  { id: 'projects', label: 'Project 1' },
  { id: 'team', label: 'Officers' },
  { id: 'join', label: 'Join' },
]
