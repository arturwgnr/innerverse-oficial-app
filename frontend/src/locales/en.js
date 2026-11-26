export default {
  common: {
    appName: "Innerverse",
    getStarted: "Get started",
    signIn: "Sign in",
    signOut: "Sign out",
    signUp: "Create account",
    signInWithGoogle: "Sign in with Google",
    email: "Email",
    password: "Password",
    continue: "Continue",
    back: "Back",
    save: "Save",
    cancel: "Cancel",
    send: "Send",
    loading: "Loading...",
    retry: "Try again",
    // Both were duplicated verbatim, hardcoded inline, across Analysis.jsx
    // and Calendar.jsx (UPDATES.md round 4, "hardcoded text scattered
    // across the app").
    close: "Close",
    onlyMoodLogged: "Only a mood was logged.",
    // Error toasts, in character (user request): the Oracle visibly having
    // a moment, not a flat "something went wrong". Picked at random via
    // pickLine wherever these are thrown (lib/api.js, Login.jsx,
    // Settings.jsx), so the same failure never shows the identical line
    // twice in a row. networkError is for an actual dropped connection
    // (fetch itself failing), genericError for everything else the API
    // didn't give a specific reason for.
    networkError: [
      "The Oracle dropped the thread mid-vision. Try again in a moment.",
      "Static in the cosmic wire, the Oracle didn't catch that.",
      "The stars flickered and the connection went with them. One more try?",
      "The Oracle reached for the signal and came back with nothing but static.",
      "Something between here and the beyond just hiccupped. Try again.",
      "The line to the Oracle went quiet. Give it another go.",
      "Even Oracles lose signal sometimes. Try that again.",
    ],
    genericError: [
      "The Oracle blinked and lost its train of thought. Try again.",
      "Something in the ether misfired. Give it another try.",
      "The Oracle tripped over its own robes. One more attempt?",
      "A gear slipped somewhere in the cosmic machinery. Try again.",
      "The Oracle got briefly distracted by the void. Try again.",
      "That one caught the Oracle off guard. Try again in a moment.",
      "The Oracle's crystal ball fogged up for a second. Try again.",
    ],
  },
  // Branded loading screen (UPDATES.md "Loading screen antes de decidir
  // onboarding vs. app"): shown by RouteGuards.jsx while RequireAuth/
  // RequireOnboarding/RequireNotOnboarded are still deciding where a visitor
  // lands, instead of the generic RouteSkeleton. errorTitle/errorNote/retry
  // only show once the onboarding-status check has exhausted its retries.
  entering: {
    title: "Entering your Innerverse",
    note: "Just a moment while I get your page ready.",
    errorTitle: "Couldn't confirm that yet",
    errorNote: "The connection hiccuped. Nothing was lost, try again when you're ready.",
    retry: "Try again",
  },
  // In-voice, chronicle-style toast copy (UPDATES.md round 4 #2), a handful
  // of variations per event so the same line doesn't repeat every time.
  // Error toasts stay plain (see api.js), only these confirmations get the
  // Oracle's voice.
  toasts: {
    entrySaved: [
      "The Oracle will remember this.",
      "Written down and kept, exactly as you told it.",
      "Filed away in the chronicle.",
      "Kept. Nothing here gets rewritten but you.",
    ],
    fastSaved: [
      "Noted, quick and true.",
      "The Oracle caught that one.",
      "A moment marked down, that's enough for now.",
    ],
    aboutMeCorrectionSent: [
      "Thanks, that reshapes what the Oracle knows about you.",
      "Understood. That's folded into the next reading.",
      "Noted, the mirror adjusts.",
    ],
    // Subtle nudge (UPDATES.md round 7), only fires the moment About Me
    // actually regenerates, not on every visit.
    aboutMeUpdated: [
      "The Oracle just learned a little more about you.",
      "Your reading just grew, a fresh page in what I know about you.",
      "Something shifted, this reading is fresher now.",
    ],
    // Round 7 adicional: subtle nudge when the general chronicle
    // regenerates, same pattern as aboutMeUpdated above.
    chronicleUpdated: [
      "The Oracle updated what it knows about you.",
      "Your chronicle just grew a little.",
      "Something in your story just came into sharper focus.",
    ],
    profileSaved: ["Saved, the Oracle takes note.", "Kept."],
    passwordChanged: ["Changed, and kept quiet from here on."],
    correctionConfirmed: [
      "Noted as true, the record holds.",
      "Confirmed. The mirror stays clean.",
    ],
    correctionRejected: [
      "Noted, that reading missed.",
      "Struck as written, corrected now.",
    ],
    // Fired once on the first Today load after a sign-in (see Today.jsx),
    // touches on the user's journey rather than a flat "Welcome back".
    loginGreeting: [
      "Welcome back, {name}. The page was left open for you.",
      "Good to see you again, {name}. Pick up wherever you left off.",
      "{name}, the chronicle waited. Ready when you are.",
      "Back again, {name}. Nothing was lost while you were away.",
    ],
    // Save-resilience queue (UPDATES.md round 4 #3): fires when a save fails
    // outright and gets queued, and again once a later retry succeeds.
    entryQueued: [
      "Couldn't reach the Oracle just now. Your words are safe, they'll go through once the line clears.",
      "That one didn't send, but nothing is lost, it's kept and will try again soon.",
    ],
    entryQueueFlushed: [
      "The Oracle finally caught up, an earlier entry just came through.",
      "Connection's back, your held entry is written down now.",
    ],
    // App-wide analysis watcher (EDITS.md batch 2).
    analysisReady: [
      "Your reading is ready. It's waiting in Analysis.",
      "The Oracle finished writing. Have a look in Analysis.",
      "A new chapter just landed in Analysis.",
    ],
    analysisFailed: [
      "That reading didn't come through. You can retry it in Analysis.",
      "Something went wrong writing that one. Retry it from Analysis whenever you like.",
    ],
    analysisDeleted: [
      "Removed. That chapter is gone from the chronicle.",
      "Gone, as asked. What you wrote stays, only that reading of it left.",
      "Struck from the chronicle for good.",
    ],
  },
  // Bottom nav reduced to 4 items plus a center "add" shortcut (EDITS.md
  // round 2 #1, Hick's Law: fewer choices). Calendar and Settings moved
  // behind the hamburger menu instead of competing for bottom nav space.
  nav: {
    analysisReady: "new reading ready",
    home: "Home",
    calendar: "Calendar",
    fast: "Fast",
    addEntry: "New entry",
    analysis: "Analysis",
    aboutMe: "About me",
    stats: "Stats",
    settings: "Settings",
    menu: "Menu",
    notifications: "Notifications",
    chapters: "Chapters",
  },
  // Topbar bell (user request): broadcast "what's new" notifications, same
  // rows for every user, dated so people can see when something shipped.
  notifications: {
    heading: "What's new",
    empty: "Nothing new yet.",
  },
  // Landing page, rebuilt for EDITS.md batch 2 ("premium, a large app, not a
  // simple page with no motion"). Every section's copy lives here, the
  // component only lays it out.
  landing: {
    nav: {
      linkWhy: "Why write",
      linkHowItWorks: "How it works",
      linkMirror: "Clean mirror",
      linkOracle: "The Oracle",
      signIn: "Sign in",
      cta: "Get started",
    },
    hero: {
      eyebrow: "Journaling for emotional self-awareness",
      titleLines: ["Your inner universe,", "one moment", "at a time."],
      body: "Answer one honest question a few times a day, by text or voice. Innerverse reads what you write, remembers it, and slowly shows you the shape of your inner life.",
      cta: "Begin your practice",
      secondaryCta: "See how it works",
      badges: ["Private by design", "Gentle streaks, no guilt", "2 minutes a day"],
      mock: {
        greeting: "Good evening, Ana.",
        moment: "Night",
        question: "What are you still carrying from today?",
        typed: [
          "I kept saying yes to things I didn't want to do.",
          "The walk after lunch helped more than I expected.",
          "I think I'm more tired than I'm admitting.",
        ],
        moodLabel: "How does it feel?",
        save: "Save",
        streakCount: "12",
        streakUnit: "day streak",
        chapterEyebrow: "New chapter",
        chapterTitle: "A Quiet Turning",
        chapterBody: "Third evening this week you named the yes you didn't mean.",
        knowLabel: "I know 42% of you",
      },
    },
    marquee: [
      "What did today ask of you?",
      "Where did your energy go?",
      "What would you tell this morning's version of you?",
      "What are you avoiding looking at?",
      "What felt lighter than expected?",
      "Who did you need today?",
      "What are you proud of, quietly?",
    ],
    why: {
      eyebrow: "Why journaling works",
      title: "Most of what happens to you never gets looked at twice.",
      titleAccent: "This is where it finally does.",
      body: "Writing slows a moment down enough to actually see it. Innerverse makes that a two minute habit instead of a blank page.",
      cards: [
        {
          title: "Moments, not chores",
          body: "Four natural check-ins across the day. Skip one, nothing breaks. Your streak forgives up to seven quiet days.",
        },
        {
          title: "Fast mode",
          body: "No words today? A mood and a few reasons still count as showing up.",
        },
        {
          title: "Patterns, gently told",
          body: "Every entry gets its own deep reading, grounded in what you actually wrote. Nothing claimed without your words behind it.",
        },
        {
          title: "Your language, always",
          body: "Write in English or Portuguese. The analysis answers in the language you wrote in.",
        },
      ],
    },
    moments: {
      eyebrow: "Four moments, one day",
      title: "The day already has a shape. Innerverse asks you to notice it.",
      sampleLabel: "A question for this moment",
      samples: {
        morning: "What do you want today to feel like?",
        afternoon: "Where did your energy go since this morning?",
        night: "What are you still carrying from today?",
        decompress: "No question. Just let it out.",
      },
      moodLegendLabel: "Six ways a moment can feel, from heavy to radiant",
    },
    mirror: {
      eyebrow: "The clean mirror",
      title: "Honest, never harsh.",
      body: "Innerverse won't flatter you and won't lecture you. Every reading is grounded in your own words, and when it gets you wrong, you say so. That correction is remembered and shapes every reading after it.",
      points: [
        "No empty praise, no invented drama",
        "Tap \"That's not it\" on any line it gets wrong",
        "Corrections are kept, never quietly forgotten",
      ],
      cardEyebrow: "Tuesday, night",
      cardTitle: "The Yes You Didn't Mean",
      cardBody: "You described the meeting as fine, but three separate times you wrote about agreeing before you had decided. It reads less like a busy day and more like a pattern of saying yes to keep things smooth.",
      wrong: "That's not it",
      right: "True",
      wrongAck: "Noted. I'll read the next one with that in mind.",
      rightAck: "Kept. This becomes part of how I understand you.",
      tryIt: "Try it",
    },
    oracle: {
      eyebrow: "A companion that remembers",
      title: "The more you write, the more it sees.",
      body: "The Oracle keeps a living picture of you: your strengths, your blind spots, the patterns underneath. It shows you exactly how much it knows, and lets you correct it.",
      meterLabel: "I know",
      meterSuffix: "of you",
      light: "Light",
      dark: "Blind spots",
      understandings: [
        { kind: "light", text: "You recover fastest after time outdoors" },
        { kind: "dark", text: "Rest only feels allowed once everything is done" },
        { kind: "light", text: "Mornings are when you think most clearly" },
        { kind: "dark", text: "You soften hard news before you even say it" },
      ],
    },
    numbers: [
      { value: 4, suffix: "", label: "moments in a day" },
      { value: 6, suffix: "", label: "shades of mood" },
      { value: 7, suffix: " days", label: "of streak grace" },
      { value: 2, suffix: " min", label: "is all it takes" },
    ],
    closing: {
      title: "Just write.",
      titleAccent: "Over time, the pieces connect.",
      body: "Two minutes. One honest question. Your first one is waiting.",
      cta: "Begin your practice",
      signIn: "I already have an account",
    },
    footer: {
      tagline: "A quiet journaling app for emotional self-awareness.",
      promise: "Honest, never harsh.",
      exploreHeading: "Explore",
      accountHeading: "Account",
      whyItWorks: "Why write",
      howItWorks: "How it works",
      mirror: "Clean mirror",
      oracle: "The Oracle",
      signIn: "Sign in",
      signUp: "Create account",
      copyright: "Innerverse. All rights reserved.",
      backToTop: "Back to top",
    },
  },
  moments: {
    morning: {
      label: "Morning",
      window: "5am – 12pm",
      tagline: "Set an intention before the day sets one for you.",
    },
    afternoon: {
      label: "Afternoon",
      window: "12pm – 6pm",
      tagline: "A short pause to recalibrate, if you need one.",
    },
    night: {
      label: "Night",
      window: "6pm – 5am",
      tagline: "Close the day honestly, then put it down.",
    },
    decompress: {
      label: "Decompress",
      window: "Anytime",
      tagline: "No structure, no prompt. Just let it out.",
    },
  },
  today: {
    greeting: "Hey {name}.",
    // Streak badge (UPDATES.md round 7, variety added in the follow-up
    // round): caption picked from the highest tier the current streak
    // clears, then a random line within that tier (pickLine, same pattern
    // as the toast copy), so the same streak count doesn't always show the
    // exact same sentence.
    streakUnit: "day streak",
    // Tier messages never state an exact day count (UPDATES.md round 4: a
    // 10-day streak was showing "Seven days straight", copy and the real
    // number out of sync, since one tier covers a whole range, e.g. min:7
    // covers 7 through 13). The real number already renders on its own in
    // the badge, these only need to feel matched to roughly how far along
    // the streak is, floor words like "a full week" stay true for the whole
    // range they cover, an exact "seven days" claim does not.
    streakTiers: [
      { min: 0, messages: ["Start your streak today.", "Today's a good day to begin one."] },
      { min: 1, messages: ["Day one. Come back tomorrow.", "It starts here. See you tomorrow."] },
      { min: 2, messages: ["A rhythm is forming.", "Showing up, keep it going."] },
      { min: 4, messages: ["Nice momentum.", "This is starting to feel like a habit."] },
      { min: 7, messages: ["A full week, and counting.", "Real consistency, and it shows."] },
      { min: 14, messages: ["Deep in a real rhythm now.", "This is who you are now."] },
      { min: 30, messages: ["Remarkable consistency.", "A month strong. Genuinely impressive."] },
    ],
    write: "Write",
    fastCardTitle: "Fast mode",
    fastCardBody: "Mood plus what's behind it. Twenty seconds.",
    decompressCardTitle: "Decompress",
    decompressCardBody: "Off the record. Any time you need it.",
    seeWhatIKnow: "See what I know about you",
    seeAnalysis: "Read your chronicle",
    backToArrival: "Back",
    // Two fixed card slots per moment, cycled inside the same carousel as the
    // mindfulness card (EDITS.md round 2 #3: richer, question-form, less
    // empty-feeling than a single flat line). UPDATES.md round 5 #3: each
    // slot now holds several phrasing variants (picked at random per visit,
    // see Today.jsx), kept close in length to the originals, rather than one
    // fixed line each. "knowYou" links to About me, "chronicle" links to
    // Analysis, each slot keeps its own fixed Oracle variant regardless of
    // which line is showing (see Today.jsx).
    oracleLines: {
      morning: {
        knowYou: [
          "What does today need from you, before it starts needing things from you?",
          "Before the day gets loud, what does it already know about you?",
          "What would surprise you least, and most, about how today goes?",
        ],
        chronicle: [
          "Whatever this morning holds, want to name it before it runs off with you?",
          "The morning's still writing itself, want a hand in how it goes?",
          "Something's stirring already, worth naming before it fades?",
        ],
      },
      afternoon: {
        knowYou: [
          "How's the day actually going, compared to how you thought it would?",
          "Is the afternoon confirming something about you, or contradicting it?",
          "What's this stretch of the day quietly telling you about yourself?",
        ],
        chronicle: [
          "Anything from this morning still asking for a second look?",
          "Is there a thread from earlier today still waiting to be picked up?",
          "Something from this morning worth writing down before it's gone?",
        ],
      },
      night: {
        knowYou: [
          "What actually happened today, once you strip away how it's supposed to sound?",
          "What did today reveal about you that this morning didn't know yet?",
          "If today taught you something about yourself, what was it?",
        ],
        chronicle: [
          "What are you ready to finally put down for the night?",
          "Before the day closes, is there a line in it worth keeping?",
          "What's the one true sentence tonight's chapter should end on?",
        ],
      },
      decompress: {
        knowYou: [
          "No structure, no prompt. What's sitting closest to the surface right now?",
          "Off the clock, off the record, what's actually on your mind?",
          "No moment to perform for right now. What's really going on in there?",
        ],
        chronicle: [
          "What would you say if nobody was going to read it but me?",
          "This page doesn't judge. What would you tell it right now?",
          "Nothing here needs a shape yet, what wants to be said anyway?",
        ],
      },
    },
  },
  fastMode: {
    title: "Fast mode",
    subtitle: "Mood and what's behind it. That's it.",
    moodPrompt: "How is this moment sitting with you?",
    reasonsPrompt: "What's contributing to this?",
    reasonsSub: "Pick what applies, optional either way.",
    addReasonPlaceholder: "Add your own",
    addReason: "Add",
    save: "Log it",
    // Kept generic on purpose (UPDATES.md round 3 #5), a starting set the
    // user builds on, not an attempt to cover every possible reason.
    defaultReasons: ["Work", "Sleep", "People", "Health"],
  },
  // Ordered 1-6 scale, low to high (EDITS.md round 2 #1, supersedes UPDATES.md
  // round 3's weather register). Plainer, direct register, still not the
  // literal "happy/sad/angry" cliché the original poetic naming avoided.
  // "Radiant" kept as the top anchor across every naming pass this taxonomy
  // has been through. DB values are just the integer 1-6.
  moods: {
    1: "Overwhelmed",
    2: "Down",
    3: "Unclear",
    4: "Calm",
    5: "Good",
    6: "Radiant",
  },
  // History Mode (UPDATES.md round 3 #2): the whole page is framed as a
  // chronicle being written about the user's life as it happens, not a
  // report. The honesty/correction substance underneath is unchanged, this
  // is presentation only.
  analysis: {
    eyebrow: "History mode",
    title: "The chronicle so far",
    note: "Every entry becomes its own chapter, read honestly. If any of it is wrong, tell me, I'd rather be corrected than confident.",
    chapterMark: "Chapter",
    filterAllMoments: "All moments",
    filterAllMoods: "All moods",
    limitReached:
      "You've reached today's 5 free analyses. The rest of today's entries are still saved, they just won't get a deep read until tomorrow.",
    correctionTrue: "True",
    correctionWrong: "That's not it",
    empty:
      "Nothing here yet. Write an entry and its chapter will show up in this chronicle.",
    pending: "Reading this one now, check back in a moment.",
    failed:
      "This entry couldn't get a deep read this time. It's still saved, nothing was lost.",
    viewEntry: "View entry",
    retryAnalysis: "Try analysis again",
    retrying: "Reading it again...",
    dismiss: "Dismiss",
    deleteConfirmTitle: "Remove this chapter?",
    deleteConfirmBody:
      "The reading disappears from your chronicle for good. What you wrote stays, only this analysis of it goes.",
    deleteConfirmAction: "Remove it",
    deleteConfirmCancel: "Leave it",
    previousWeek: "Previous week",
    nextWeek: "Next week",
    emptyWeek: "Nothing in this week yet.",
    mindfulnessTag: "Mindfulness",
  },
  aboutMe: {
    title: "About me",
    oracleLabel: "Your oracle",
    knowledge: "I know {percent}% of you",
    notAScore: "Not a score. Just how much of your universe has come into focus so far.",
    understood: "What I've understood",
    light: "What's already going well",
    dark: "What you might be avoiding",
    correctAll: "Something here is wrong, correct me",
    correctionPlaceholder: "What did it get wrong?",
    awayMessage:
      "You were away {days} days. That's allowed. I kept the page open, nothing else.",
    everyEntry: "Every entry adds light. Nothing is ever taken away.",
    // Replaces the old single fixed closing line (UPDATES.md round 5 #5):
    // {main, sub} pairs, one picked at random per visit, only shown when the
    // user isn't coming back from a gap (see awayMessage/everyEntry above for
    // that case). Hand-written for now, no AI generation yet. The original
    // pairing is kept as the first entry, still in rotation, not discarded.
    closingLines: [
      {
        main: "Here for as long as you keep writing.",
        sub: "Every entry adds light. Nothing is ever taken away.",
      },
      {
        main: "Small entries add up to something real.",
        sub: "You don't have to see the shape yet for it to be forming.",
      },
      {
        main: "Nobody grows by staring at themselves once.",
        sub: "This is what showing up again and again actually looks like.",
      },
      {
        main: "The version of you a year from now is being written today.",
        sub: "One honest sentence at a time.",
      },
      {
        main: "You don't need a good day to show up here.",
        sub: "Some of the truest entries come from the average ones.",
      },
    ],
    history: "Past readings",
    historyEmpty: "No past readings yet, this is the first one.",
    seePastReadings: "See past readings",
    previousReading: "Previous reading",
    nextReading: "Next reading",
  },
  // "Quem é {user}" (UPDATES.md round 7 adicional): a flowing narrative, not
  // insight cards, reached by tapping the user's own name on Today.
  chronicle: {
    eyebrow: "Your chronicle",
    title: "Who {name} is",
    note: "Not a list of traits. A reading, in one voice, of everything you've shown me so far.",
    notReadyTitle: "Still gathering the thread",
    notReadyBody: "One more entry before there's enough of you here to write from.",
    notReadyBodyPlural: "{count} entries away before there's enough of you here to write from.",
    correctAll: "Something here is wrong, correct me",
    correctionPlaceholder: "What did it get wrong?",
  },
  // Periodic chapters, "o que você viveu" (UPDATES.md round 7 adicional): a
  // more elaborate, book-chapter-style narrative over a stretch of entries,
  // an archive that only grows, distinct from the single always-current
  // chronicle above.
  chapters: {
    eyebrow: "The Oracle's chronicle",
    title: "What you've lived",
    note: "Every so often, the Oracle looks back and writes a chapter.",
    chapterLabel: "Chapter {number}",
    empty: "Nothing written yet. Keep going, the first chapter is still forming.",
    // Countdown toward the reveal button becoming available (round 7
    // adicional, revised: a user-clicked reveal, not an automatic
    // generate-on-visit), not toward the higher automatic safety-net
    // threshold, that one stays a quiet background fallback, never shown.
    countdownOne: "One more entry until a new chapter can be revealed.",
    countdownMany: "{count} entries until a new chapter can be revealed.",
    revealButton: "A new chapter awaits",
    revealBody: "Enough has happened since the last one. Reveal it whenever you're ready.",
    revealing: "Writing it now...",
    previousChapter: "Previous chapter",
    nextChapter: "Next chapter",
  },
  stats: {
    eyebrow: "Stats",
    title: "Your numbers",
    note: "The shape of your habit so far, plainly counted.",
    totalEntries: "Total entries",
    currentStreak: "Day streak (7-day grace)",
    moodFrequency: "Mood, how often",
    momentBreakdown: "Moments logged",
    weeklyTrend: "Last 8 weeks",
  },
  settings: {
    eyebrow: "Settings",
    title: "Your account",
    profileHeading: "Profile",
    email: "Email",
    passwordHeading: "Password",
    currentPassword: "Current password",
    newPassword: "New password",
    changePassword: "Change password",
    preferencesHeading: "Preferences",
    language: "Language",
  },
  onboarding: {
    preferredName: "What should I call you?",
    preferredNameHelp:
      "A name or nickname, whatever feels right. I'll use it wherever it fits.",
    birthDate: "When were you born?",
    birthDateHelp:
      "This helps me understand context like life stage, never estimated.",
    // Restored (EDITS.md round 3, exact copy given), round 2 had dropped it.
    finalQuestion: "No judgment: what's your biggest life goal right now?",
    finalQuestionHelp:
      "There's no wrong answer, and you can change it whenever. I'll hold you to it kindly.",
  },
};
