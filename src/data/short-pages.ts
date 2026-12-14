/**
 * The middle of the short project pages: a few sections of text, each with
 * its clips and stills, then one or more demo videos. Files live in
 * public/projects/<slug>/; `name` is the file name without its extension.
 */

export type Media = {
  /** <name>.mp4 (if video) and <name>.webp, the poster or the still. */
  name: string;
  video?: boolean;
  alt: string;
  caption?: string;
  /** Pixel size, for the aspect ratio. */
  w: number;
  h: number;
};

export type ShortSection = {
  title: string;
  body: string[];
  media: Media[];
};

export type Demo = Media & { label: string; sound?: boolean };

export type ShortPage = {
  sections: ShortSection[];
  demos: Demo[];
  /** A line under the Demo heading. */
  demoNote?: string;
};

export const shortPages: Record<string, ShortPage> = {
  intro: {
    sections: [
      {
        title: 'The front door',
        body: [
          'Intro has two sides: applicants looking for work, and companies posting jobs and running interviews. Four of us built it over a semester. Besides the interviews and the resume summaries, my part covered jobs and applications, file storage on S3, the analytics and much of the interface.',
          'The landing page and the logo came last. I redesigned the login, navbar and side menu in the same pass, so the applicant and company sides read as one product rather than two projects stitched together.',
        ],
        media: [
          {
            name: 'landing',
            alt: 'The Intro landing page: the headline "Extraordinary Talent, Effortless Interviews", a Sign Up button and four portrait photos.',
            w: 1600,
            h: 1000,
          },
        ],
      },
      {
        title: 'Finding a job',
        body: [
          'Applicants start on a home page with their own job-hunt numbers and jobs recommended from the interest tags they picked at sign-up.',
          'I redesigned the jobs page so search, the Applied, Saved and Recommended tabs, and saving a job all happen in one place. Before, bookmarking a job meant leaving the list.',
        ],
        media: [
          {
            name: 'job-search',
            video: true,
            alt: 'The jobs page. A search by title, location and salary narrows the cards, a job is saved with its bookmark, and the Saved tab shows it.',
            w: 1600,
            h: 1000,
          },
          {
            name: 'applicant-home',
            alt: 'The applicant home page: a bar chart of applications by stage, from submitted to rejected, above three recommended jobs.',
            caption: 'The applicant home: where your applications stand, and jobs picked from your interests.',
            w: 1600,
            h: 1000,
          },
        ],
      },
      {
        title: 'Applying without waiting',
        body: [
          'Applying means uploading a resume, which fills in the form, and an optional intro video. The uploads and the AI summary of the resume can take a while, so I moved the submission into the background. The applicant keeps browsing and a toast tells them when it has gone through.',
          'The cost was more shared state: global contexts for applications and interviews, so any page can show what is still in progress.',
        ],
        media: [
          {
            name: 'background-submit',
            video: true,
            alt: 'An application form for a Product Designer role. A resume is uploaded, the form is submitted, and the applicant moves on while a toast confirms it was sent.',
            w: 1600,
            h: 1000,
          },
        ],
      },
      {
        title: 'Recorded interviews',
        body: [
          'Companies can set a recorded test with their own questions, coding ones included. The interview page runs on a timer with the camera and screen recording on, and code questions get an editor that runs the answer.',
          'I fixed the screen recording and the list of recordings, so a recruiter can watch an interview back or download it later.',
        ],
        media: [
          {
            name: 'recorded-interview',
            video: true,
            alt: 'A recorded interview session with a 30-minute timer and the camera in the corner. A Python question is answered in the code editor and run, then a written question is answered below.',
            w: 1600,
            h: 1000,
          },
        ],
      },
      {
        title: 'Reviewing applicants',
        body: [
          'Each posting has its own board, split into all applicants, pending interview and interviewed. Recruiters shortlist, reject or bookmark from the card itself, without opening each profile.',
          'I built the analytics behind both dashboards, for companies and for applicants, from aggregation endpoints on the Flask side.',
        ],
        media: [
          {
            name: 'pipeline',
            video: true,
            alt: 'The company dashboard with a chart of applicants per job. A posting is opened, its applicants appear as cards, and one is shortlisted and moves to the next tab.',
            w: 1600,
            h: 1000,
          },
          {
            name: 'applicants',
            alt: 'The View Applicants page: a bar chart by stage above three applicant cards, each with Shortlist and Reject buttons.',
            caption: 'Every applicant to a posting, with the decision on the card.',
            w: 1600,
            h: 1000,
          },
        ],
      },
      {
        title: 'Live interviews, on the record',
        body: [
          'Live interviews happen inside Intro, with screen sharing, a whiteboard and a code editor. I added recording to S3 and transcription, so the applicant overview keeps the resume, its AI summary and each interview’s transcript together.',
          'The live call isn’t shown here. It needs real accounts, so these clips come from a local copy with made-up people and companies.',
        ],
        media: [
          {
            name: 'transcript',
            video: true,
            alt: 'An applicant overview with the resume on the left. Scrolling down reaches the interview recordings, and a transcript of a live interview opens.',
            w: 1600,
            h: 1000,
          },
        ],
      },
    ],
    demos: [
      {
        name: 'demo',
        label: 'Walkthrough',
        alt: 'A walkthrough of Intro: the landing page, an applicant searching and applying, a recorded interview, then a company reviewing applicants and a transcript.',
        w: 1600,
        h: 900,
      },
    ],
  },

  'kya-khana-hai': {
    sections: [
      {
        title: 'One button',
        body: [
          'Every plan with friends stalls on the same question: what should we eat? Kya Khana Hai answers it with one button. Press Decide, watch a bagel spin while it “thinks”, and it names a restaurant.',
          'Each pick comes with three ways out: Order, Map and Retry. Retry matters most, because nobody takes the first answer. The pick is random on purpose. There is no ranking to argue with.',
        ],
        media: [
          {
            name: 'retry',
            video: true,
            alt: 'The result screen reads “We have chosen for you: Dahlia” with Order, Map and Retry buttons. Retry is pressed, the bagel spins, and Boomerang is chosen.',
            w: 1440,
            h: 900,
          },
        ],
      },
      {
        title: 'Hidden mascots',
        body: [
          'Under the Decide button, a pizza, a burger, a coffee, a bowl of ramen and a steak are hiding. They fade in as the cursor passes and fade out behind it.',
          'Nobody needs it. It’s there for people who wave the cursor around while they make up their mind.',
        ],
        media: [
          {
            name: 'mascots',
            video: true,
            alt: 'The Decide section on white. As the cursor sweeps left to right under the button, small food mascots fade in and out in a wave.',
            w: 1600,
            h: 900,
          },
        ],
      },
      {
        title: 'Two versions',
        body: [
          'The first version, in March 2025, was Angular and Tailwind, with a small Flask and MongoDB backend serving a hand-picked list of restaurants. It worked, but a random picker doesn’t need a server.',
          'I rebuilt it in Framer in June 2026 and spent the time on type, colour and motion instead. It works the same way on a phone. The mascots are stock artwork from Magnific, credited on the site.',
        ],
        media: [
          {
            name: 'demo-phone',
            video: true,
            alt: 'The whole flow on a phone: the burger mascot, scrolling to Decide, the spinning bagel, a pick and a retry.',
            caption: 'The same flow on a phone.',
            w: 720,
            h: 1280,
          },
        ],
      },
    ],
    demos: [
      {
        name: 'demo',
        label: 'Walkthrough',
        alt: 'A walkthrough of Kya Khana Hai on desktop: the landing page, Decide, a pick, a retry and a second pick.',
        w: 1600,
        h: 900,
      },
    ],
  },

  singedin: {
    sections: [
      {
        title: 'Your songs first',
        body: [
          'Before anything gets rewritten, SingedIn needs your music. Connect Spotify and it saves your liked songs and their covers. Fetch Lyrics then pulls each song’s lyrics from Genius.',
          'I keep only the choruses and bridges, the lines people actually remember. Songs with no lyrics or not in English are set aside, and a list records what didn’t come through, because Genius sometimes returns the wrong song entirely.',
          'Two sliders, temperature and similarity, decide how far the rewrite is allowed to stray.',
        ],
        media: [
          {
            name: 'connect',
            video: true,
            alt: 'The SingedIn app, dark with green accents. Connect Spotify is clicked and turns into the account name. The temperature slider moves from 0.3 to 0.7, and Fetch Lyrics changes to Lyrics Fetched.',
            w: 1600,
            h: 1000,
          },
        ],
      },
      {
        title: 'One sentence at a time',
        body: [
          'Paste a post and send it. The post is split into sentences, and for each one the closest lyrics are found in a ChromaDB vector store. GPT then rewrites the sentence around a line that fits.',
          'I send the sentences either side as well, so the post still reads as one piece. A multi-query retriever widens the search, so the same chorus doesn’t win every sentence. The grammar can still slip, and some fits are a stretch. For a joke, that’s fine.',
        ],
        media: [
          {
            name: 'send',
            video: true,
            alt: 'A three-paragraph LinkedIn post is typed into the message box and sent. A loader runs, then the rewritten post fades in with lyric chips through it.',
            w: 1600,
            h: 1000,
          },
          {
            name: 'post-typed',
            alt: 'The original post in the message box, before sending: three paragraphs about moving into creative work.',
            caption: 'What goes in: an ordinary LinkedIn post.',
            w: 1600,
            h: 1000,
          },
        ],
      },
      {
        title: 'Show every line’s source',
        body: [
          'The lyrics are the joke, so they shouldn’t blend in. Each one comes back as a chip with its album cover, and hovering shows the song it came from.',
          'I styled it like an LLM playground, with shadcn components, which makes the whole thing look more serious than it is.',
        ],
        media: [
          {
            name: 'hover',
            video: true,
            alt: 'The rewritten post. The cursor hovers the chip “living in a material world”, then “imagine a world”, and a card shows each song.',
            w: 1600,
            h: 1000,
          },
          {
            name: 'result',
            alt: 'The finished post with seven lyric chips in it, each with a small album cover.',
            w: 1600,
            h: 1000,
          },
          {
            name: 'result-hover',
            alt: 'The finished post with a hover card open on one chip, naming the song “imagine”.',
            w: 1600,
            h: 1000,
          },
          {
            name: 'chips',
            alt: 'A close-up of the rewritten post: lines such as “enough for me, for now”, “lonely is my muse” and “I have questions for you” set as chips in the text.',
            caption: 'Seven liked songs, worked into one post.',
            w: 1600,
            h: 377,
          },
        ],
      },
    ],
    demoNote:
      'Spotify only lets an individual developer’s app sign in a short list of approved users, so SingedIn runs locally rather than on the web. The first video is my own recording, with my own liked songs.',
    demos: [
      {
        name: 'demo',
        label: 'My recording, with sound',
        sound: true,
        alt: 'A screen recording of SingedIn: signing in with Spotify, fetching lyrics, then sending a post and getting it back with lyrics in it.',
        w: 1600,
        h: 940,
      },
      {
        name: 'walkthrough',
        label: 'Walkthrough',
        alt: 'A walkthrough with a title card: connecting Spotify, fetching lyrics, sending a post and the lyrics appearing in it.',
        w: 1600,
        h: 900,
      },
    ],
  },
};
