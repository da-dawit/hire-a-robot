// Hire-a-Robot example data.
// Each job comes from a real public comment (ev); research.js holds the quotes and how many
// other comments asked for the same thing. Where an applicant's limits are quoted, src lists
// the research quotes they come from. Place photos are real photos of similar places (Wikimedia
// Commons). Place details, test results, documents, dates, costs and decisions are examples.
window.HAR = {
  // The demo's robot-maker account (an example, not a real company).
  me: 'Sample Robotics',

  // Conditions a job can have. Residents answer in everyday words (ask); each answer becomes a
  // fixed test with a number (levels, target, unit). Applicants answer q. more: higher is better.
  // note: what robot makers often say instead.
  caps: {
    rain: {label: 'Rain', desc: 'Outdoors in heavy rain.', unit: 'minutes', more: true,
      ask: 'How heavy does the rain get there?', q: 'How long did it keep working in this rain?',
      levels: {
        light: {plain: 'Light rain or drizzle', test: '30 minutes of light rain (2 mm an hour).', target: 30},
        heavy: {plain: 'Heavy rain, like a summer storm', test: '60 minutes of heavy rain (10 mm an hour).', target: 60},
        storm: {plain: 'Rainstorms that last for hours', test: '3 hours of rainstorm (30 mm an hour).', target: 180}},
      note: 'Makers often quote an IP rating, such as IPX5. That alone does not prove an hour in real rain.'},
    night: {label: 'Darkness', desc: 'Only street lights, or less.', unit: 'lux', more: false,
      ask: 'How dark is it when the work happens?', q: 'What is the darkest light it worked in?',
      levels: {
        lit: {plain: 'Lit by street lights', test: 'Street lighting (10 lux).', target: 10},
        dim: {plain: 'Only a few dim lights', test: 'Dim light (1 lux).', target: 1},
        dark: {plain: 'No lights at all', test: 'No lighting (under 0.1 lux).', target: 0.1}},
      note: 'Light is measured in lux. A lit street is about 10 lux; a full moon is under 1.'},
    surprise: {label: 'Unplanned situations', desc: 'Accidents, breakdowns, odd questions.', unit: 'out of 10', more: true, kind: 'list',
      ask: 'What unexpected things happen there?', hint: 'One per line. For example: the traffic lights stop working.',
      q: 'Out of 10 unplanned situations in your tests, how many did it handle without help?',
      test: 'Handles 8 in 10 of the listed situations without help.', target: 8,
      note: 'Makers may call these “edge cases”. Ask if they were tested outside a showroom.'},
    crowds: {label: 'Crowds', desc: 'People pressed close around it.', unit: 'people per m²', more: true,
      ask: 'How crowded does it get?', q: 'What is the most crowded place it kept working in?',
      levels: {
        busy: {plain: 'Busy, like a shopping street', test: '1 person per square metre.', target: 1},
        squeeze: {plain: 'People squeeze past it', test: '2 people per square metre.', target: 2},
        packed: {plain: 'Packed, like a metro platform at rush hour', test: '4 people per square metre.', target: 4}},
      note: 'A robot that stops whenever someone is close may be safe, but it won’t get the job done in a crowd.'},
    talk: {label: 'Questions', desc: 'Everyday questions, including from older people.', unit: '%', more: true,
      ask: 'What do people ask?', q: 'With real visitors, what share of questions did it answer correctly?',
      levels: {
        simple: {plain: 'Simple questions, such as where the toilet is', test: '9 in 10 simple questions answered, in a noisy place.', target: 90},
        forms: {plain: 'Questions about documents and forms', test: '9 in 10 questions on forms answered, or passed to staff.', target: 90},
        older: {plain: 'Questions from older people, in Mandarin or Cantonese', test: '9 in 10 questions from older people answered, in Mandarin or Cantonese.', target: 90}},
      note: 'Lab speech accuracy is usually far higher than in a noisy hall with older speakers.'},
    fragile: {label: 'Fragile items', desc: 'Plates and glasses, without breaking them.', unit: 'per 1,000', more: false,
      ask: 'What does it have to handle?', q: 'How many items did it drop or break, per 1,000?',
      levels: {
        light: {plain: 'Plastic and paper things', test: 'Under 5 drops per 1,000 items.', target: 5},
        plates: {plain: 'Plates, bowls and glasses', test: 'At most 2 breakages per 1,000 plates and glasses.', target: 2}},
      note: 'Makers may quote a “grasp success rate” from a lab. Ask how many real plates it handled.'},
    pace: {label: 'Busy hours', desc: 'As fast as the busiest hour needs.', more: true, kind: 'rate',
      ask: 'At the busiest hour, how many does it need to handle?', hint: 'A number, and what it is. For example: 400 plates and bowls.',
      test: '{n} {what} an hour at the busiest time.',
      q: 'What is the most it handled in one hour?',
      note: 'Makers may quote a “cycle time” for one item. Ask for a full hour at a real rush.'},
    stairs: {label: 'Stairs', desc: 'Up and down stairs and kerbs.', unit: 'steps', more: true, kind: 'num',
      ask: 'About how many steps?', hint: 'Count them if you can. One floor of a walk-up building is usually 16 to 18 steps.',
      plainT: 'About {n} steps', test: '{n} steps up and back down, without help.',
      q: 'What is the most steps it climbed in one go, up and back down, without help?',
      note: 'One step in a showroom is not six floors of worn concrete stairs.'},
    steady: {label: 'Steadying a person', desc: 'Holding someone up if they stumble.', unit: 'kg', more: true,
      ask: 'How much help does the person need?', q: 'What is the most weight it stayed upright under when someone leaned or fell on it?',
      levels: {
        arm: {plain: 'Someone to hold on to', test: 'Stays steady with 20 kg leaning on it.', target: 20},
        stumble: {plain: 'Someone to catch them if they stumble', test: 'Stays upright when a 60 kg person stumbles into it.', target: 60}},
      note: 'Makers may quote a “payload”. Carrying a box is not catching a person.'},
    corners: {label: 'Corners', desc: 'Gutters, corners and under benches.', unit: '%', more: true,
      ask: 'What is the hardest part to reach?', q: 'What share of a real street did it clean, corners included?',
      levels: {
        gutters: {plain: 'Gutters and kerb edges', test: '95% of the street cleaned, gutters included.', target: 95},
        under: {plain: 'Under benches and between parked bikes', test: '95% cleaned, under benches and between bikes included.', target: 95}},
      note: 'A “coverage rate” from a map may leave out gutters and corners.'}
  },

  // Technical words that must be explained in plain words in an application.
  // cs: case-sensitive (for short capitals like DOF).
  words: [
    {re: '\\blidar\\b', term: 'LiDAR', plain: 'a laser sensor that measures how far away things are'},
    {re: '\\bSLAM\\b', cs: true, term: 'SLAM', plain: 'how it maps a place and works out where it is'},
    {re: '\\bIP(?:X|\\d)\\d\\b', cs: true, term: 'IP54', plain: 'how well it keeps out dust and water'},
    {re: '\\bDOF\\b|degrees of freedom', term: 'DOF', plain: 'the number of joints it can move'},
    {re: '\\btele-?operat\\w*|\\bteleop\\b', term: 'teleoperated', plain: 'controlled by a person from a distance'},
    {re: '\\bautonom\\w*', term: 'autonomous', plain: 'works on its own, with no one controlling it'},
    {re: '\\bpayload\\b', term: 'payload', plain: 'the weight it can carry'},
    {re: '\\bend[- ]effectors?\\b', term: 'end effector', plain: 'its hand or gripper'},
    {re: '\\bdexterous\\b', term: 'dexterous hand', plain: 'a hand with fingers that can move one by one'},
    {re: '\\bactuators?\\b', term: 'actuator', plain: 'a motor that moves a joint'},
    {re: '\\bservos?\\b', term: 'servo', plain: 'a small motor'},
    {re: '\\btorque\\b', term: 'torque', plain: 'turning force'},
    {re: '\\bIMU\\b', cs: true, term: 'IMU', plain: 'a sensor that helps it keep its balance'},
    {re: '\\bAMR\\b', cs: true, term: 'AMR', plain: 'a robot on wheels that drives itself'},
    {re: '\\bLLMs?\\b|large language models?', term: 'LLM', plain: 'AI that reads and writes sentences'},
    {re: '\\bVLA\\b', cs: true, term: 'VLA', plain: 'AI that turns what it sees and hears into movements'},
    {re: '\\bASR\\b', cs: true, term: 'ASR', plain: 'software that turns speech into text'},
    {re: '\\bTTS\\b', cs: true, term: 'TTS', plain: 'software that reads text aloud'},
    {re: '\\bNLP\\b', cs: true, term: 'NLP', plain: 'software that understands language'},
    {re: '\\bROS\\b', cs: true, term: 'ROS', plain: 'common robot software'},
    {re: '\\bTOPS\\b', cs: true, term: 'TOPS', plain: 'how fast its computer is'},
    {re: '\\bRGB-?D\\b|depth cameras?', term: 'RGB-D camera', plain: 'a camera that also measures distance'},
    {re: 'computer vision', term: 'computer vision', plain: 'cameras and software that recognise what they see'},
    {re: 'obstacle avoidance', term: 'obstacle avoidance', plain: 'steering around things in its way'},
    {re: '\\b(?:edge|corner) cases?\\b', term: 'edge case', plain: 'an unusual situation'},
    {re: '\\bMTBF\\b', cs: true, term: 'MTBF', plain: 'average time between breakdowns'},
    {re: '\\buptime\\b', term: 'uptime', plain: 'the share of time it is working'},
    {re: '\\blatency\\b', term: 'latency', plain: 'delay'},
    {re: '\\brepeatability\\b', term: 'repeatability', plain: 'how exactly it can repeat the same movement'},
    {re: '\\bcycle time\\b', term: 'cycle time', plain: 'the time it takes for one item'},
    {re: '\\b(?:k?Wh|mAh)\\b', cs: true, term: 'kWh', plain: 'battery size'},
    {re: '\\blux\\b', term: 'lux', plain: 'a measure of how bright it is'}
  ],

  cats: {
    streets: {label: 'Streets and traffic'},
    people:  {label: 'Helping people'},
    questions: {label: 'Answering questions'},
    cleaning: {label: 'Kitchens and cleaning'}
  },
  districts: ['Bao’an', 'Dapeng', 'Futian', 'Guangming', 'Longgang', 'Longhua', 'Luohu', 'Nanshan', 'Pingshan', 'Qianhai', 'Yantian'],
  reasons: [
    {id: 'simpler', text: 'A simpler machine or a person does the job better'},
    {id: 'conditions', text: 'Could not cope with the conditions (rain, dark, heat)'},
    {id: 'unexpected', text: 'Could not handle unexpected situations'},
    {id: 'operator', text: 'Still needs a person beside it'},
    {id: 'safety', text: 'Not safe enough around people'},
    {id: 'show', text: 'Looks impressive but does not do the job'},
    {id: 'evidence', text: 'Its test results came from a showroom, not a real place'},
    {id: 'cost', text: 'Costs too much for what it does'}
  ],

  // Applicant fields:
  //   about: what it is, in plain words. rate: Meets (yes) / Partly meets / Does not meet on each condition.
  //   res: the number for each condition's test (v, or show for a description), where it was tested
  //        (none, lab, site, job) and which file shows it (video, spec, test).
  //   video: length, where it was filmed, whether anyone controlled it, and whether it was cut or sped up.
  //   docs: example PDFs in assets/examples.
  jobs: [
    {id: 'junction', ref: 'HR-0101', opens: '2026-12-01', closes: '2026-12-24', duties: ['Direct cars, scooters and people crossing at the junction during rush hours.', 'Take over when the traffic lights fail or there is an accident.'], cat: 'streets', title: 'Direct traffic at a busy junction', area: 'Longgang', place: 'A busy junction, Longgang',
      when: 'Rush hours, every day', needs: ['rain', 'night', 'surprise'], success: 'Traffic keeps moving at rush hour, in any weather, with no collisions.', helps: 'Drivers, cyclists and people crossing', ev: 'c047',
      lv: {rain: 'heavy', night: 'lit', surprise: ['The traffic lights stop working', 'An accident blocks a lane', 'An ambulance needs to get through', 'A delivery rider goes through a red light', 'Someone asks for directions']},
      site: [['Indoors or outdoors', 'Outdoors, in the middle of the road'], ['Shelter from rain', 'None'], ['Power', 'A socket in the traffic-light box at the corner'], ['Ground', 'Flat road. The painted lines get slippery in rain'], ['Phone signal', 'Good'], ['Busiest time', '7:30 to 9 a.m.: about 2,000 cars and scooters an hour'], ['Size', '6 lanes, about 24 m to cross']],
      photos: [
        {src: 'assets/places/junction-1.jpg', alt: 'Scooters and bicycles waiting at a city junction, with tall flats behind', cap: 'A similar junction: Shangbu Road, Futian, at 6 p.m.', by: 'Elaodou Anudyem Lukas', lic: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0_Futian_%E4%B8%8A%E6%AD%A5%E8%B7%AF_Shangbu_Road_February_2024_R12S_19_junction_cross_way.jpg'},
        {src: 'assets/places/junction-2.jpg', alt: 'A wide crossing with traffic and bollards', cap: 'The same junction, looking across.', by: 'Elaodou Anudyem Lukas', lic: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0_Futian_%E4%B8%8A%E6%AD%A5%E8%B7%AF_Shangbu_Road_February_2024_R12S_21.jpg'}],
      apps: [
        {id: 'junction-r', name: 'Humanoid traffic robot', maker: 'Sample Robotics', applied: '2026-12-02', kind: 'robot', rate: {rain: 'no', night: 'partly', surprise: 'no'}, person: 'Someone nearby with a remote', charge: 'A few hours', cost: 'High',
          about: 'A robot the size of a person. It stands in the junction and waves its arms to tell drivers when to stop and go. A person standing nearby controls it with a remote.',
          res: {rain: {v: 10, where: 'lab', file: 'test'}, night: {v: 20, where: 'site', file: 'video', at: '0:40'}, surprise: {v: 2, where: 'lab', file: 'test'}},
          video: {len: '1 min 40 s', where: 'lab', control: 'remote', speed: 'cut'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/junction-r-spec.pdf'}, {key: 'test', label: 'Test report', href: 'assets/examples/junction-r-test.pdf'}],
          pitch: 'Signals with its arms and gets drivers’ attention.', limit: '“It’s all controlled by someone nearby with a remote.” Outdoor and rain use is “still lacking”.', src: ['c008', 'i35']},
        {id: 'junction-m', name: 'Smarter traffic light', kind: 'machine', rate: {rain: 'yes', night: 'yes', surprise: 'no'}, person: 'No one', charge: 'Mains power', cost: 'Low',
          about: 'Traffic lights that change on their own when a queue builds up, using cameras on the poles.',
          res: {rain: {v: 9999, show: 'Any weather, for years', where: 'job'}, night: {v: 0, show: 'Any light (it is lit itself)', where: 'job'}, surprise: {v: 1, where: 'job'}},
          pitch: 'Works 24 hours a day, rain or shine.', limit: 'Can’t deal with an accident or a broken signal.'},
        {id: 'junction-p', name: 'Traffic officer', kind: 'person', rate: {rain: 'yes', night: 'yes', surprise: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          about: 'A traffic officer stands in the junction and directs traffic by hand.',
          res: {rain: {v: 480, show: 'A full shift, in a raincoat', where: 'job'}, night: {v: 1, show: 'Street lighting, with a torch', where: 'job'}, surprise: {v: 9, where: 'job'}},
          pitch: 'Deals with accidents, broken signals and surprises.', limit: 'Long hours standing in traffic.'}]},
    {id: 'dishes', ref: 'HR-0104', opens: '2026-11-02', closes: '2026-11-30', duties: ['Wash, dry and stack plates, bowls and glasses during lunch and dinner.', 'Keep up with the lunch rush without breaking anything.'], cat: 'cleaning', title: 'Wash the dishes at a robot restaurant', area: 'Longgang', place: 'A robot restaurant, Bantian',
      when: 'Lunch and dinner, every day', needs: ['fragile', 'pace'], success: 'Clean plates ready for every table at the lunch rush, nothing broken.', helps: 'Kitchen staff', ev: 'c004',
      lv: {fragile: 'plates', pace: {n: 400, what: 'plates and bowls'}},
      site: [['Indoors or outdoors', 'Indoors, in the kitchen'], ['Power', 'Sockets along the wall'], ['Ground', 'Tiles, wet most of the time'], ['Narrowest gap', '0.9 m between the sink and the shelves'], ['Busiest time', '12 to 1 p.m.: about 400 plates and bowls an hour'], ['Heat', 'About 35 °C next to the sink in summer']],
      apps: [
        {id: 'dishes-r', name: 'Humanoid robot', maker: 'Sample Robotics', applied: '2026-11-05', kind: 'robot', rate: {fragile: 'no', pace: 'no'}, person: 'One operator nearby', charge: 'A few hours', cost: 'High',
          about: 'A robot the size of a person. It picks up plates with two hands and puts them in the sink or on a rack. One operator watches it the whole time.',
          res: {fragile: {v: 30, where: 'lab', file: 'spec'}, pace: {v: 60, where: 'lab', file: 'video', at: '1:10'}},
          video: {len: '2 min 5 s', where: 'lab', control: 'partly', speed: 'fast'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/dishes-r-spec.pdf'}],
          pitch: 'Carries trays and draws a crowd.', limit: '“Can’t grasp, can’t place accurately, breaks when bumped.”', src: ['i42']},
        {id: 'dishes-m', name: 'Dishwasher and one worker', kind: 'machine', rate: {fragile: 'yes', pace: 'yes'}, person: 'One worker loads it', charge: 'Mains power', cost: 'Low',
          about: 'A dishwasher that washes a full rack in about a minute. One worker loads it and checks the plates.',
          res: {fragile: {v: 1, where: 'job'}, pace: {v: 600, where: 'job'}},
          pitch: 'Washes rack after rack; the worker loads it and checks plates.', limit: 'Needs a person to load it.'},
        {id: 'dishes-p', name: 'Kitchen worker', kind: 'person', rate: {fragile: 'yes', pace: 'partly'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          about: 'A kitchen worker washes, dries and stacks by hand.',
          res: {fragile: {v: 2, where: 'job'}, pace: {v: 250, where: 'job'}},
          pitch: 'Washes, sorts and deals with breakages.', limit: 'Tiring work, paid about 28 yuan an hour.', note: 'Pay figure from our midterm research'}]},
    {id: 'walk', ref: 'HR-0105', opens: '2026-12-03', closes: '2026-12-31', duties: ['Meet the resident at their door and help them down the stairs.', 'Walk with them to the clinic and back.', 'Call a family member or the clinic if they feel unwell.'], cat: 'people', title: 'Walk an older neighbour to the clinic', area: 'Futian', place: 'A walk-up estate, Futian',
      when: 'Weekday mornings', needs: ['stairs', 'steady', 'talk'], success: 'They get there and back safely, and someone notices if they feel unwell.', helps: 'Older residents who live alone', ev: 'c100',
      lv: {stairs: 102, steady: 'stumble', talk: 'older'},
      site: [['Indoors or outdoors', 'Both: a stairwell, then the street'], ['Stairs', '6 floors, 102 steps, no lift. A handrail on one side only'], ['Distance', '650 m to the clinic, with one road crossing'], ['Ground', 'Worn concrete steps, then uneven paving'], ['Shelter from rain', 'None on the street'], ['Power', 'No socket in the stairwell'], ['Phone signal', 'Weak in the stairwell']],
      apps: [
        {id: 'walk-r', name: 'Humanoid robot', kind: 'robot', rate: {stairs: 'no', steady: 'no', talk: 'partly'}, person: 'One operator nearby', charge: 'A few hours', cost: 'High',
          about: 'A robot the size of a person that walks beside the resident and talks to them. It walks on flat ground only.',
          res: {stairs: {v: 12, where: 'lab', file: 'video', at: '0:20'}, steady: {v: 5, where: 'lab', file: 'spec'}, talk: {v: 60, where: 'lab'}},
          video: {len: '55 s', where: 'lab', control: 'remote', speed: 'cut'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/walk-r-spec.pdf'}],
          pitch: 'Walks beside them on flat ground.', limit: '“Humanoids fall over very easily now.” It can’t climb stairs.', src: ['c091', 'c100']},
        {id: 'walk-p', name: 'Community volunteer', kind: 'person', rate: {stairs: 'yes', steady: 'yes', talk: 'yes'}, person: 'Is the person', charge: 'Set times only', cost: 'Low',
          about: 'A volunteer from the neighbourhood comes to the door and walks with them.',
          res: {stairs: {v: 102, where: 'job'}, steady: {v: 60, show: 'Holds their arm on every step', where: 'job'}, talk: {v: 95, where: 'job'}},
          pitch: 'Steadies them on the stairs and chats on the way.', limit: 'Only free at set times.'},
        {id: 'walk-a', name: 'Wheeled robot + volunteer', kind: 'robot', rate: {stairs: 'no', steady: 'no', talk: 'yes'}, person: 'A volunteer nearby', charge: 'All day', cost: 'Medium', volunteer: true,
          about: 'A robot on wheels that rolls beside the resident. A local volunteer walks a few steps behind and takes over with a hand controller when it gets stuck.',
          res: {stairs: {v: 0, show: 'Cannot climb steps', where: 'site', file: 'spec'}, steady: {v: 0, show: 'Cannot hold a person up', where: 'site'}, talk: {v: 92, where: 'site', file: 'video', at: '1:30'}},
          video: {len: '3 min 10 s', where: 'site', control: 'partly', speed: 'real'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/walk-a-spec.pdf'}],
          pitch: 'Talks on the way and calls for help; the volunteer takes over when needed.', limit: 'Can’t hold someone up or climb stairs.'}]},
    {id: 'hall', ref: 'HR-0103', opens: '2026-11-20', closes: '2026-12-18', duties: ['Greet visitors and send them to the right counter.', 'Answer common questions about documents and forms.', 'Find a member of staff when a question is unusual.'], cat: 'questions', title: 'Answer questions at the service hall', area: 'Futian', place: 'District service hall, Futian',
      when: 'Opening hours, weekdays', needs: ['talk', 'surprise', 'crowds'], success: 'Visitors find the right counter first time, without queuing twice.', helps: 'Visitors, especially older people', ev: 'i06',
      lv: {talk: 'forms', surprise: ['A visitor has the wrong documents', 'A visitor speaks only Cantonese', 'A visitor is upset or angry', 'The queue-number machine breaks', 'A question nobody has asked before'], crowds: 'busy'},
      site: [['Indoors or outdoors', 'Indoors'], ['Ground', 'Flat, smooth floor'], ['Power', 'Sockets by every counter'], ['Phone signal', 'Good. Free Wi-Fi'], ['Busiest time', 'Monday, 9 to 11 a.m.: about 300 visitors an hour'], ['Noise', 'Loud at busy times. Queue numbers are called out']],
      photos: [
        {src: 'assets/places/hall-1.jpg', alt: 'The entrance to a government service hall, with a help desk and a touch-screen kiosk', cap: 'A similar place: the entrance to a service hall at the Civic Centre, Futian.', by: 'Gowh HOIWAM 668 WOOAMM', lic: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0_Futian_%E5%B8%82%E6%B0%91%E4%B8%AD%E5%BF%83_Civic_Centre_Aministration_Service_Hall_%E5%B8%82%E6%94%BF%E5%8B%99%E4%B8%AD%E5%BF%83_Shenzhen_Government_Service_Center_July_2026_N13P_100.jpg'},
        {src: 'assets/places/hall-2.jpg', alt: 'A queue-number machine next to a welcome sign', cap: 'The queue-number machine, where many visitors first need help.', by: 'Ginoad itmooda L', lic: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0%E5%8D%80_Futian_%E5%B8%82%E6%B0%91%E4%B8%AD%E5%BF%83_Civic_Center_%E6%94%BF%E5%BA%9C%E9%83%A8%E9%96%80%E5%A4%A7%E5%BB%B3_Administration_Service_Hall_October_2018_SSG_signs.jpg'}],
      apps: [
        {id: 'hall-r', name: 'Information robot', maker: 'Sample Robotics', applied: '2026-11-22', kind: 'robot', rate: {talk: 'no', surprise: 'no', crowds: 'partly'}, person: 'Staff nearby', charge: 'All day', cost: 'Medium',
          about: 'A robot on wheels with a screen on its chest. It greets visitors, answers the questions it has been taught, and points the way to counters.',
          res: {talk: {v: 10, where: 'site', file: 'test'}, surprise: {v: 1, where: 'lab'}, crowds: {v: 0.5, where: 'site', file: 'video', at: '0:50'}},
          video: {len: '1 min 20 s', where: 'site', control: 'auto', speed: 'real'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/hall-r-spec.pdf'}, {key: 'test', label: 'Test report', href: 'assets/examples/hall-r-test.pdf'}],
          pitch: 'Greets visitors and answers the questions it was set up for.', limit: '“Ask ten questions, nine get no answer.”', src: ['i03']},
        {id: 'hall-p', name: 'Counter staff', kind: 'person', rate: {talk: 'yes', surprise: 'yes', crowds: 'partly'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          about: 'A member of staff at the front desk.',
          res: {talk: {v: 95, where: 'job'}, surprise: {v: 9, where: 'job'}, crowds: {v: 0.6, show: 'Queues build up when it gets busy', where: 'job'}},
          pitch: 'Answers anything and checks documents.', limit: 'Queues at busy times.'},
        {id: 'hall-m', name: 'Touch-screen kiosk + one staff', kind: 'machine', rate: {talk: 'partly', surprise: 'partly', crowds: 'yes'}, person: 'One staff member', charge: 'Mains power', cost: 'Low',
          about: 'A touch screen that answers common questions, with one member of staff beside it for everything else.',
          res: {talk: {v: 70, where: 'job'}, surprise: {v: 5, where: 'job'}, crowds: {v: 2, where: 'job'}},
          pitch: 'Common questions on screen; the staff member takes the rest.', limit: 'Some older visitors need help using it.'}]},
    {id: 'sweep', ref: 'HR-0106', opens: '2026-12-05', closes: '2027-01-04', duties: ['Sweep pavements, gutters and corners on the side streets.', 'Finish before 7 a.m., including on rainy days.'], cat: 'cleaning', title: 'Sweep the side streets before 7 a.m.', area: 'Nanshan', place: 'Side streets, Nanshan',
      when: 'Every morning, 5 to 7 a.m.', needs: ['corners', 'night', 'rain'], success: 'Streets clean before the morning rush, every day of the year.', helps: 'Everyone who uses the street', ev: 'c014',
      lv: {corners: 'gutters', night: 'dim', rain: 'heavy'},
      site: [['Indoors or outdoors', 'Outdoors'], ['Length', 'About 1.2 km of side streets, with gutters on both sides'], ['Ground', 'Old paving, some of it broken'], ['In the way', 'Scooters and bikes parked on the pavement'], ['Light', 'A few street lights. Dark until about 6:30 a.m. in winter'], ['Shelter from rain', 'None'], ['Power', 'None on the street. A depot 400 m away']],
      photos: [
        {src: 'assets/places/sweep-1.jpg', alt: 'A green street-sweeper truck on a road lined with trees', cap: 'A street sweeper at work: Sungang West Road, Futian.', by: 'Husyewl Lmsiuyu RAUOM', lic: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0_Futian_%E7%AD%8D%E5%B4%97%E8%A5%BF%E8%B7%AF_Sungang_West_Road_%E6%B7%B1%E5%9C%B3%E7%92%B0%E8%A1%9B_Shenzhen_Sanitation_November_2023_R12S_01.jpg'},
        {src: 'assets/places/sweep-2.jpg', alt: 'Close-up of a sweeper truck’s brush next to the kerb', cap: 'The brush can reach the kerb, but not behind parked bikes.', by: 'Husyewl Lmsiuyu RAUOM', lic: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0_Futian_%E5%BD%A9%E7%94%B0%E8%B7%AF_Caitian_Road_November_2023_R12S_11.jpg'}],
      apps: [
        {id: 'sweep-r', name: 'Humanoid robot with a broom', kind: 'robot', rate: {corners: 'partly', night: 'partly', rain: 'no'}, person: 'One operator per robot', charge: '1 to 2 hours', cost: 'High',
          about: 'A robot the size of a person that holds a broom and sweeps the pavement. One operator walks with it.',
          res: {corners: {v: 60, where: 'site', file: 'video', at: '0:35'}, night: {v: 2, where: 'site'}, rain: {where: 'none'}},
          video: {len: '1 min 30 s', where: 'site', control: 'partly', speed: 'fast'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/sweep-r-spec.pdf'}],
          pitch: 'Sweeps open pavement.', limit: 'Has to recharge and cool down every 1 to 2 hours, and comes with its own operator.', src: ['i17', 'i19']},
        {id: 'sweep-m', name: 'Street-sweeper vehicle', kind: 'machine', rate: {corners: 'no', night: 'yes', rain: 'yes'}, person: 'One driver', charge: 'All shift', cost: 'Medium',
          about: 'A small truck with brushes underneath that sweeps the road edge as it drives.',
          res: {corners: {v: 40, where: 'job'}, night: {v: 0.5, where: 'job'}, rain: {v: 240, where: 'job'}},
          pitch: 'Sweeps a whole road quickly.', limit: '“Lots of nooks and corners still need people.”', src: ['c013']},
        {id: 'sweep-p', name: 'Sanitation worker', kind: 'person', rate: {corners: 'yes', night: 'yes', rain: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          about: 'A sanitation worker with a broom and a cart.',
          res: {corners: {v: 99, where: 'job'}, night: {v: 0.5, where: 'job'}, rain: {v: 120, where: 'job'}},
          pitch: 'Gets into every corner.', limit: '“It’s old men and women now; young people won’t do it.”', src: ['c014']}]},
    {id: 'guide', ref: 'HR-0107', opens: '2026-12-08', closes: '2027-01-07', duties: ['Meet blind and partially sighted passengers at the station entrance.', 'Guide them through the crowds to the right platform.', 'Know when routes change because of building works.'], cat: 'people', title: 'Guide blind passengers through a metro station', area: 'Futian', place: 'Interchange station, Futian',
      when: 'All day', needs: ['crowds', 'surprise', 'talk'], success: 'Passengers reach the right platform, even when routes change for works.', helps: 'Blind and partially sighted passengers', ev: 'c089',
      lv: {crowds: 'packed', surprise: ['A route is closed for building works', 'A lift or escalator is out of order', 'The train leaves from a different platform', 'The passenger needs the toilet'], talk: 'simple'},
      site: [['Indoors or outdoors', 'Indoors, underground'], ['Size', '3 lines and 14 exits. About 400 m from the furthest exit to the furthest platform'], ['Ground', 'Smooth floor. Tactile paving on the main routes only'], ['Busiest time', '6 to 7 p.m.: about 4 people per square metre on the platforms'], ['Power', 'Sockets in the staff rooms'], ['Phone signal', 'Good in the halls, weak on some platforms']],
      photos: [
        {src: 'assets/places/guide-1.jpg', alt: 'A crowded metro platform with people queuing at the platform doors', cap: 'A similar station: Futian, at 8 p.m.', by: 'RenRenKeiMok 2024', lic: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0_Futian_Station_platform_July_2024_R12S_106.jpg'},
        {src: 'assets/places/guide-2.jpg', alt: 'A metro platform with yellow tactile paving next to an escalator', cap: 'Tactile paving beside the escalator, on the same platform.', by: 'RenRenKeiMok 2024', lic: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:SZ_%E6%B7%B1%E5%9C%B3_Shenzhen_%E7%A6%8F%E7%94%B0_Futian_Station_platform_July_2024_R12S_101.jpg'}],
      apps: [
        {id: 'guide-r', name: 'Wheeled guide robot', kind: 'robot', rate: {crowds: 'no', surprise: 'partly', talk: 'partly'}, person: 'Staff on call', charge: 'All day', cost: 'Medium',
          about: 'A robot on wheels that leads passengers along set routes and talks to them. It stops when people block the way.',
          res: {crowds: {v: 1, where: 'job', file: 'video', at: '2:05'}, surprise: {v: 5, where: 'job'}, talk: {v: 75, where: 'job'}},
          video: {len: '2 min 40 s', where: 'job', control: 'auto', speed: 'real'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/guide-r-spec.pdf'}],
          pitch: 'Follows fixed indoor routes. At Peking University Shenzhen Hospital, 3 guide robots replaced 4 human guides.', limit: 'Gets stuck when crowds block the way.', note: 'Hospital figure from our midterm research'},
        {id: 'guide-p', name: 'Station volunteer', kind: 'person', rate: {crowds: 'yes', surprise: 'yes', talk: 'yes'}, person: 'Is the person', charge: 'Set times only', cost: 'Low',
          about: 'A volunteer meets the passenger and walks with them, arm in arm.',
          res: {crowds: {v: 4, where: 'job'}, surprise: {v: 9, where: 'job'}, talk: {v: 95, where: 'job'}},
          pitch: 'Guides passengers and reassures them.', limit: 'Not always on shift.'},
        {id: 'guide-m', name: 'Tactile paving + audio signs', kind: 'machine', rate: {crowds: 'yes', surprise: 'no', talk: 'no'}, person: 'No one', charge: 'Always on', cost: 'Low',
          about: 'Raised lines on the floor that a cane can feel, and speakers that announce the platform.',
          res: {crowds: {v: 99, show: 'Any crowd (it is part of the floor)', where: 'job'}, surprise: {v: 0, where: 'job'}, talk: {v: 0, show: 'Cannot answer questions', where: 'job'}},
          pitch: 'Always there, no staff needed.', limit: 'No help once someone is lost.'}]},
    {id: 'checks', ref: 'HR-0102', opens: '2026-12-02', closes: '2026-12-30', duties: ['Stop cars at highway checkpoints on Friday and Saturday nights.', 'Give breath tests and wave cars through.', 'Stay safe next to fast traffic.'], cat: 'streets', title: 'Run night-time drink-driving checks', area: 'Citywide', place: 'Highway checkpoints',
      when: 'Friday and Saturday nights', needs: ['night', 'rain', 'surprise'], success: 'Checks run every weekend night and no officer is hurt by passing traffic.', helps: 'Traffic police officers', ev: 'c038',
      lv: {night: 'dim', rain: 'heavy', surprise: ['A driver refuses to stop', 'A car speeds towards the checkpoint', 'A driver is too drunk to stand', 'Rain makes the road slippery']},
      site: [['Indoors or outdoors', 'Outdoors, on the highway'], ['Traffic', 'Cars pass at up to 80 km/h, 2 m away'], ['Light', 'Police van lights only'], ['Shelter from rain', 'None'], ['Power', 'From the police van'], ['When', 'Friday and Saturday, 10 p.m. to 3 a.m.']],
      apps: [
        {id: 'checks-r', name: 'Humanoid robot + remote operator', kind: 'robot', rate: {night: 'partly', rain: 'no', surprise: 'partly'}, person: 'One remote operator', charge: 'A few hours', cost: 'High',
          about: 'A robot the size of a person that stands at the checkpoint and signals cars to stop. A police officer controls it from the van.',
          res: {night: {v: 2, where: 'site', file: 'video', at: '0:15'}, rain: {v: 15, where: 'lab', file: 'spec'}, surprise: {v: 4, where: 'site'}},
          video: {len: '1 min 15 s', where: 'site', control: 'remote', speed: 'cut'},
          docs: [{key: 'spec', label: 'Specification sheet', href: 'assets/examples/checks-r-spec.pdf'}],
          pitch: 'Stands in the dangerous spot while its operator stays at a safe distance.', limit: 'Can’t give a breath test on its own yet. Rain use is “still lacking”.', src: ['i35']},
        {id: 'checks-p', name: 'Traffic police officer', kind: 'person', rate: {night: 'yes', rain: 'yes', surprise: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          about: 'A traffic police officer stops cars and gives breath tests.',
          res: {night: {v: 0.5, where: 'job'}, rain: {v: 240, where: 'job'}, surprise: {v: 9, where: 'job'}},
          pitch: 'Tests drivers and makes arrests.', limit: 'Stands next to fast traffic at night.'},
        {id: 'checks-m', name: 'Speed camera + warning signs', kind: 'machine', rate: {night: 'yes', rain: 'yes', surprise: 'no'}, person: 'No one', charge: 'Always on', cost: 'Low',
          about: 'A speed camera and flashing signs that slow cars down before the checkpoint.',
          res: {night: {v: 0.1, where: 'job'}, rain: {v: 9999, show: 'Any weather', where: 'job'}, surprise: {v: 0, where: 'job'}},
          pitch: 'Slows cars down, 24 hours a day.', limit: 'Can’t stop or test anyone.'}]}
  ],
  // Volunteer tasks, both local. standby: stand by a robot on its trial shift and take over with a
  // hand controller when it gets stuck. home: record an everyday task at home with a hand-held UMI
  // gripper (delivered and collected). Progress figures are examples.
  tasks: [
    {id: 'plates', job: 'dishes', role: 'home', title: 'Stack wet plates and bowls', what: 'Pick up a wet plate or bowl and stack it on a rack.', goal: 300, done: 182},
    {id: 'corner', job: 'sweep', role: 'home', title: 'Sweep a corner into a dustpan', what: 'Sweep dust out of a corner and into a dustpan.', goal: 200, done: 64},
    {id: 'door', job: 'walk', role: 'home', title: 'Open a heavy door and hold it', what: 'Open a stairwell or front door and hold it while someone walks through.', goal: 150, done: 21},
    {id: 'guide-bot', job: 'guide', role: 'standby', robot: 'guide-r', title: 'Stand by the guide robot', what: 'Walk a few metres behind the guide robot. When it gets stuck in a crowd, take over and steer it.', when: 'Weekdays, 7 to 10 a.m. or 5 to 8 p.m.', goal: 20, done: 7},
    {id: 'sweep-bot', job: 'sweep', role: 'standby', robot: 'sweep-r', title: 'Stand by the sweeping robot', what: 'Stay near the sweeping robot. When it misses a corner or stops, take over.', when: 'Every morning, 5 to 7 a.m.', goal: 10, done: 2}
  ],
  // Example starting state, so the demo isn't empty. "Reset demo" returns to this.
  seed: {
    stages: {'junction-r': 'trial', 'junction-m': 'trial', 'guide-r': 'trial', 'sweep-r': 'trial', 'hall-r': 'declined', 'hall-m': 'trial', 'hall-p': 'trial', 'dishes-m': 'hired', 'dishes-r': 'declined', 'dishes-p': 'declined'},
    trials: {'junction-r': true, 'junction-m': true, 'dishes-m': true, 'dishes-p': true},
    declines: {
      'hall-r': {reasons: ['unexpected', 'simpler'], note: 'Older visitors gave up after the second question.', at: '2026-12-04'},
      'dishes-r': {reasons: ['conditions', 'evidence', 'operator'], note: 'It dropped plates when the kitchen got busy, and it needed its operator the whole time. Its plate test was done in a showroom.', at: '2026-11-28'},
      'dishes-p': {reasons: ['cost'], note: 'We chose the dishwasher with one worker instead.', at: '2026-11-28'}
    }
  }
};
