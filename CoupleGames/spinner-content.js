/* Couple Games — The Spinner: conversation content, batch 1 (written for this app, original wording; the Gottman Institute's published research
   on Love Maps, bids, 5:1 and fondness and admiration inspired some of the shapes, nothing is copied from their cards).
   Ten topics, each with three rungs: L = Light, C = Closer, D = Deep. Deep is never landed on by the wheel; it is only reached by choosing "Go deeper".
   Two wildcard wedges (Dare, Story Time) have one pool each. how = who does what (answer: one answers, then the other; together: both do it; story: one tells).
   A card passes if it is specific, answerable in about thirty seconds, asks for a story or a choice rather than yes/no, and makes someone laugh or lean in.
   To change a card: edit the text here. Anything you cut just stops appearing. The tests flag duplicates and cards that are too long. */
(function (root) {
  var C = root.CoupleContent = root.CoupleContent || {};
  C.SPIN = [

    { id: 'then', title: 'Us, Then', hue: '#E0A458', how: 'answer', rungs: {
      L: [
        'What was the very first thing you noticed about me, before we’d really talked?',
        'Narrate our first date like a nature documentary. Hushed voice. Dramatic pauses.',
        'What’s the smallest detail from our first month that you can still see perfectly?',
        'Which of my early habits did you decide to let slide, and when did you give up?',
        'If the day we met were a film, what’s the opening song?',
        'What did you tell your friends about me after we first hung out?'
      ],
      C: [
        'When did you first know this was serious? Take me back to the exact moment.',
        'What did you imagine I was like before you knew me, and what did you get wrong?',
        'What did you worry about early on that turned out to be nothing?',
        'Which moment of our story would you want to watch again from the outside?',
        'When did you first see a side of me that made you trust me more?',
        'What was the riskiest thing you said to me early on, and how did it feel when I answered?'
      ],
      D: [
        'What did you hope, pray or quietly promise yourself about us at the very beginning?',
        'When did you feel most chosen by me?',
        'Is there something from our early years you’ve never told me because it felt too tender?',
        'What part of our story do you hold on to as proof that we can get through hard things?',
        'What’s a moment in our history you wish we’d handled more gently, and what would you do now?',
        'What have I taught you that you’d never have learned on your own?'
      ] } },

    { id: 'what', title: 'What If', hue: '#9B8AE0', how: 'answer', rungs: {
      L: [
        'We win a free year, but we can’t leave the county. What’s our plan for day three?',
        'We’re opening a tiny shop together. What do we sell, and which of us is the terrible cashier?',
        'Pitch the worst possible name for our future boat. Winner gets a back rub.',
        'We wake up in each other’s day. What’s the first thing you do as me?',
        'A genie grants each of us one small, harmless superpower. What’s yours, and what’s mine?',
        'Which two people from history would you invite to dinner to make the conversation unhinged?'
      ],
      C: [
        'We can live anywhere for one year with no consequences. Where, and what does a Tuesday look like?',
        'We each get one backpack and thirty seconds. What’s in yours?',
        'What would you say to the version of me from ten years ago over a coffee?',
        'We start a tradition today that lasts fifty years. What is it?',
        'You can learn one skill instantly and forget another. What do you swap?',
        'If this season of our life had a theme song, what is it, and which line is the chorus?'
      ],
      D: [
        'If you knew you couldn’t fail, what would you try, and what would you need from me?',
        'If you could ask God one question tonight and get a plain answer, what would you ask?',
        'If you could take one worry off me tonight, which would you pick, and how would you do it?',
        'If you could rewrite one day from the last year, what would you change, and what would you leave exactly as it was?',
        'If we had to give away half of what we own, what would be easy and what would hurt?',
        'If this were our last year in this house, what would we stop doing, and what would we start?'
      ] } },

    { id: 'joys', title: 'Small Joys', hue: '#7FC8A0', how: 'answer', rungs: {
      L: [
        'Name three tiny things I did this week that you noticed. Tiny is the point.',
        'What’s a sound I make that you’d know anywhere and secretly love?',
        'Finish this sentence: ‘You’re weirdly good at…’',
        'What’s something I do in the kitchen, the car or the couch that makes you smile?',
        'What’s the nicest thing you’ve said about me to someone else lately?',
        'What’s my most reliable little habit that makes your day easier?'
      ],
      C: [
        'What do you admire in me that you don’t say out loud nearly enough?',
        'When were you last proud of me? Give me the details.',
        'Tell me about a time I was braver than I realised.',
        'What do I do, without trying, that makes other people feel at ease?',
        'Describe me at my best in three sentences, like a toast at a wedding.',
        'When this month did you feel most on my team?'
      ],
      D: [
        'What have you always seen in me that I’m not sure I’ve ever believed?',
        'How have I changed for the better since we met?',
        'What would you want me to hear from you on my worst day?',
        'What do you thank God for most about me?',
        'Is there something you’ve never properly thanked me for? Do it now.',
        'What’s the one thing about me that you hope I never lose?'
      ] } },

    { id: 'dare', title: 'Dare', hue: '#E8734A', how: 'together', pool: [
      'Say what you love about them in exactly ten words. No hyphen cheating.',
      'Slow dance for one full song. If there’s no song, hum one. Eyes open.',
      'Give each other a sixty-second hand massage. No talking.',
      'Do your best impression of them. They give it a score out of ten, and you can’t argue.',
      'Look into each other’s eyes for thirty seconds without laughing. Go.',
      'Plan a dream date in ninety seconds. Every sentence starts with ‘And then…’',
      'Compliment battle: take turns, no repeats. Whoever pauses first doesn’t lose. Both of you win.',
      'Tell them a joke you know is terrible. They have to laugh. Swap.',
      'Whisper your favourite memory of the two of you. Whisper only.',
      'Trace a message on their back with one finger. They guess what it says.',
      'Pick one thing you’ll do for them this week and promise it out loud.',
      'Recreate your first hug. The whole thing. No shortcuts.',
      'Hum a song badly. They have to guess it. Swap.',
      'Name five things about their face you love, slowly, one at a time.',
      'Swap seats and argue about something silly from each other’s side for one minute.',
      'Show them the last photo on your phone that made you smile, and tell the story behind it.',
      'Hold hands and take turns naming things you’re thankful for right now. Don’t stop until one of you can’t.',
      'Describe them as a character in a children’s book. What’s the title?',
      'Do a slow-motion high five. Eyes locked. Commit completely.',
      'Take turns finishing: ‘The thing I love most about our mornings is…’ until one of you runs out.',
      'Act out how you looked the first time you saw them. Be shameless.',
      'Give them a compliment about something nobody else would ever notice.',
      'Each of you makes up a handshake for the two of you. Then do both at once.',
      'Tell them one thing you’re going to stop pretending not to like.'
    ] },

    { id: 'dream', title: 'Dream Big', hue: '#4FB8B0', how: 'answer', rungs: {
      L: [
        'Describe our dream Saturday five years from now, hour by hour.',
        'What’s one place you want us to go together before we’re old?',
        'If we built a house, what’s the one weird room you’d insist on?',
        'What would you love us to learn together? Pottery? Dancing? Bees?',
        'A surprise windfall: what’s the first fun thing we buy, and what’s the boring thing we pay off?',
        'What’s a small adventure we could do this month?'
      ],
      C: [
        'What do you want people to feel when they’ve spent a weekend at our place?',
        'Which dream have you quietly shelved? What would it take to unshelve it?',
        'What do you want to be known for, as a couple, among the people we love?',
        'What do you want to be better at in five years, and how can I help?',
        'What does a good, ordinary day look like when we’re seventy?',
        'What do you want our home to feel like the moment someone walks in?'
      ],
      D: [
        'What do you want from me that you haven’t known how to ask for?',
        'Where do our dreams pull in different directions, and how could we honour both?',
        'What are you afraid we’ll never get to, and what could we do about it this year?',
        'What do you think God might be preparing us for?',
        'If time ran short, what would you regret not having said or done together?',
        'Which ‘someday’ should we turn into an actual date on the calendar tonight?'
      ] } },

    { id: 'faith', title: 'Faith & Wonder', hue: '#5F7FD6', how: 'answer', rungs: {
      L: [
        'Where do you feel closest to God on an ordinary day: the car, the shower, the garden, somewhere stranger?',
        'What verse or line is sticking to you right now, and why that one?',
        'What in creation makes you stop and say ‘wow’?',
        'What’s a prayer that got answered in a small, funny way?',
        'What’s a hymn or worship song you can’t help singing along to?',
        'Who showed you what faith looks like when you were growing up?'
      ],
      C: [
        'When did God feel closest to you this year, and were we together?',
        'What are you thanking God for that you haven’t told me?',
        'Where are you being stretched in your faith right now?',
        'What do you wish we prayed about together more often?',
        'What does it look like when we’re trusting God well, as a couple?',
        'What Scripture fits this season of our life?'
      ],
      D: [
        'Is there something you’ve been afraid to ask God for? Would you want me to ask it with you?',
        'Where have you been angry or disappointed with God, and what did you do with that?',
        'What do you sense God saying about us right now? What do you wish He’d say?',
        'Is there something between us that needs forgiving, or asking forgiveness for, that we haven’t said aloud?',
        'How can I help you walk closer to Jesus this year?',
        'What lie about yourself have you been half-believing, and what does God say is true?'
      ] } },

    { id: 'taste', title: 'Taste Test', hue: '#C9B458', how: 'answer', rungs: {
      L: [
        'What do I order when I want to be impressed by a menu, and what would you?',
        'Rank these and defend your last place: pancakes, tacos, ice cream, soup.',
        'What’s the song I’d play loud while driving alone? And yours?',
        'What do I pretend to like but secretly don’t?',
        'What’s my comfort show? What’s yours?',
        'If I had to pick a cheese to be, which cheese am I?'
      ],
      C: [
        'What smell takes you straight to a memory? Tell me the memory.',
        'What do you collect, secretly or openly, and why?',
        'What movie changed the way you see something?',
        'Where do you go in your head when you need to calm down?',
        'What were you obsessed with at fourteen that you still love?',
        'What food from your childhood should I learn to cook, and what’s the secret?'
      ],
      D: [
        'What song makes you cry in the good way, and which part does it?',
        'What book, film or story shaped how you think about love?',
        'What do you love that you’re a little embarrassed to admit?',
        'What do you find beautiful that most people walk right past?',
        'What do you wish I’d ask about your tastes but never do?',
        'What do you love about the way I love things?'
      ] } },

    { id: 'story', title: 'Story Time', hue: '#B77FD0', how: 'story', pool: [
      'Tell the story of the most embarrassing thing that ever happened to you. Take your time.',
      'Tell me about the best meal you’ve ever eaten, and who was at the table.',
      'Tell me about a time you were really scared and what got you through it.',
      'Tell the story of a stranger who was kind to you.',
      'Walk me through your favourite childhood home, room by room.',
      'Tell me about a time you got something wildly wrong and could only laugh about it later.',
      'Tell me about the best gift you ever gave or got.',
      'Tell the story of a day you changed your mind about something big.',
      'Tell me about a teacher, boss or mentor who shaped you.',
      'Tell me about the funniest thing you saw this week.',
      'Tell me about the last time you cried happy tears.',
      'Tell me about a trip, even a tiny one, that you’d do again tomorrow.',
      'Tell me about your worst job. Dramatise it.',
      'Tell the story of a time you were lost, literally or otherwise.',
      'Tell me about a promise you kept that nobody noticed.',
      'Tell me about a day in the past year you’d keep forever if you could.',
      'Tell me about your first crush, with as much shame as you can manage.',
      'Tell me a story from before I knew you that explains something about you today.',
      'Tell me about a time God showed up for you in a surprising way.',
      'Tell me about the bravest thing you’ve ever done.',
      'Tell me about a moment when someone said a few words that changed your life.',
      'Tell me about your best friend growing up and the trouble you got into.',
      'Tell me about something you made, fixed or built that you’re proud of.',
      'Tell me about a time you felt completely at peace.'
    ] },

    { id: 'home', title: 'Home & Days', hue: '#D68C6B', how: 'answer', rungs: {
      L: [
        'What’s the best part of our normal morning together, and what’s the worst?',
        'Which household job would you happily do forever, and which would you trade for anything?',
        'What’s the most ‘us’ object in our home?',
        'Describe my tired voice, and what it usually means.',
        'What do I do in the kitchen when I think nobody’s watching?',
        'What’s our best inside joke, and who started it?'
      ],
      C: [
        'When do you feel most at home with me? Where are we and what are we doing?',
        'What does a really good ten-minute talk about our day look like to you?',
        'Which small ritual have we let slip that you’d like back?',
        'What time of day do you most need me, and what do you need?',
        'What does a good weekend have to include for you to feel recharged?',
        'What’s something about how we run our days that you’ve been too polite to bring up?'
      ],
      D: [
        'What are you carrying in our household that you wish was lighter or shared?',
        'When do you feel like we’re ships passing, and what would help?',
        'How do you want me to come home to you after a hard day?',
        'What does real rest look like for you, and how can I protect it?',
        'What would make our home the easiest place to be honest?',
        'What do you wish I noticed more about how you hold our days together?'
      ] } },

    { id: 'spark', title: 'Spark', hue: '#D95A8E', how: 'answer', rungs: {
      L: [
        'What’s the best compliment I’ve ever given you?',
        'Describe our best kiss. Details, please.',
        'What did I wear once that made you do a double take?',
        'What tiny flirty thing do I do that you’d like more of?',
        'Slow dance in the kitchen, or sneak away for a night? Why?',
        'What’s your favourite way for me to say ‘I love you’ without saying it?'
      ],
      C: [
        'What makes you feel most wanted by me?',
        'What’s your favourite way to be held, and when?',
        'What’s one thing you’d like more of between us, and what’s a tiny first step?',
        'What’s a romantic place that doesn’t cost anything?',
        'What have you always wanted to try on a date night?',
        'What’s the nicest message I’ve ever sent you? Quote it if you can.'
      ],
      D: [
        'When do you feel most connected to me, in body and heart? What’s going on around us?',
        'What makes it hard to relax into closeness with me, and what helps?',
        'What do you wish I knew about what helps you feel desired?',
        'Tell me about a moment we felt really close, and how we get back there.',
        'If you could choose the words I say to you right now, what would they be?',
        'What do you love about being loved by me?'
      ] } },

    { id: 'family', title: 'Family Tree', hue: '#78A95A', how: 'answer', rungs: {
      L: [
        'What family tradition from your childhood would you steal for ours?',
        'Which relative do you most act like, and what’s the telltale sign?',
        'What was dinner like in your house growing up?',
        'What did your family do when someone was sick?',
        'What was the funniest thing that ever happened at a family gathering?',
        'What was your childhood nickname, and who gave it to you?'
      ],
      C: [
        'What did you learn about love from watching your parents?',
        'What did your family do well that you want in ours?',
        'What do you wish had been different about how your family handled conflict?',
        'What does a holiday look like at its very best?',
        'Who in your family do you miss, and what would you ask them?',
        'What did you want to be when you grew up, and who cheered or doubted it?'
      ],
      D: [
        'What pattern from your family are you determined not to pass on?',
        'What did you need as a kid that you didn’t always get?',
        'Where do your family’s expectations still weigh on you, and how can I stand with you?',
        'What do you want me to understand about your family that took you years to see?',
        'What blessing from your family line do you want to carry forward?',
        'What would you say to the child you were at nine?'
      ] } },

    { id: 'hard', title: 'Hard & True', hue: '#8C93A8', how: 'answer', rungs: {
      L: [
        'What’s a small thing I do that bugs you? Say it kindly and with a smile.',
        'When you’re stressed, what’s the best thing I can do?',
        'What do you need to hear from me when you’re wrong?',
        'What could our ‘I need a break, and I’ll come back’ signal be?',
        'What topic do we always circle but never settle? Name it gently.',
        'When I’m hurt, what do I do that you could read better?'
      ],
      C: [
        'When we argue, what are you really needing underneath the words?',
        'What do I say that lands harder than I mean it to?',
        'Tell me about a fight we had that ended well. What made it different?',
        'What do you want me to ask for more directly instead of hinting?',
        'When do you feel unseen by me, and how would you like me to see you?',
        'When you’re flooded, what do you do, and what do you need afterwards?'
      ],
      D: [
        'What have you been carrying that you haven’t found a good time to tell me?',
        'What are you afraid I’ll think if you tell me the whole truth about it?',
        'Where have I let you down in a way that still stings?',
        'What do you want me to understand about your hardest year?',
        'What’s one hurt you’d like to put down tonight, and how can I help carry it?',
        'What have you forgiven me for that I never knew about?'
      ] } }
  ];

  // The order the wheel is drawn in, chosen so neighbouring colours and moods contrast.
  C.SPIN_ORDER = ['then', 'what', 'joys', 'dare', 'dream', 'faith', 'taste', 'story', 'home', 'spark', 'family', 'hard'];
})(window);
