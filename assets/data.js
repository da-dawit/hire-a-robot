// Hire-a-Robot example data.
// Each job comes from a real public comment (ev); research.js holds the quotes and how many
// other comments asked for the same thing. Where an applicant's limits are quoted, src lists
// the research quotes they come from. Dates, ratings, costs, trial results and decisions are examples.
window.HAR = {
  // The demo's robot-maker account (an example, not a real company).
  me: 'Sample Robotics',
  // What a job can require. Applicants are rated Meets / Partly meets / Does not meet on each.
  caps: {
    rain:     {label: 'Works in rain', desc: 'Keeps working outdoors in heavy rain.'},
    night:    {label: 'Works at night', desc: 'Works in the dark, with only street lighting.'},
    surprise: {label: 'Handles the unexpected', desc: 'Copes with accidents, broken equipment and questions nobody planned for.'},
    crowds:   {label: 'Copes with crowds', desc: 'Keeps working when people are pressed close around it.'},
    talk:     {label: 'Answers questions', desc: 'Understands everyday questions, including from older people, and answers them.'},
    fragile:  {label: 'Handles fragile things', desc: 'Picks up and puts down plates and glasses without breaking them.'},
    pace:     {label: 'Keeps up at busy times', desc: 'Works as fast as the busiest hour needs.'},
    stairs:   {label: 'Climbs stairs and kerbs', desc: 'Goes up and down stairs and kerbs.'},
    steady:   {label: 'Can steady a person', desc: 'Can hold someone up if they stumble.'},
    corners:  {label: 'Reaches every corner', desc: 'Gets into gutters, corners and under benches.'}
  },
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
    {id: 'cost', text: 'Costs too much for what it does'}
  ],
  jobs: [
    {id: 'junction', ref: 'HR-0101', opens: '2026-12-01', closes: '2026-12-24', duties: ['Direct cars, scooters and people crossing at the junction during rush hours.', 'Take over when the traffic lights fail or there is an accident.'], cat: 'streets', title: 'Direct traffic at a busy junction', area: 'Longgang', place: 'A busy junction, Longgang',
      when: 'Rush hours, every day', needs: ['rain', 'night', 'surprise'], success: 'Traffic keeps moving at rush hour, in any weather, with no collisions.', helps: 'Drivers, cyclists and people crossing', ev: 'c047',
      apps: [
        {id: 'junction-r', name: 'Humanoid traffic robot', maker: 'Sample Robotics', applied: '2026-12-02', kind: 'robot', rate: {rain: 'no', night: 'partly', surprise: 'no'}, person: 'Someone nearby with a remote', charge: 'A few hours', cost: 'High',
          pitch: 'Signals with its arms and gets drivers’ attention.', limit: '“It’s all controlled by someone nearby with a remote.” Outdoor and rain use is “still lacking”.', src: ['c008', 'i35']},
        {id: 'junction-m', name: 'Smarter traffic light', kind: 'machine', rate: {rain: 'yes', night: 'yes', surprise: 'no'}, person: 'No one', charge: 'Mains power', cost: 'Low',
          pitch: 'Works 24 hours a day, rain or shine.', limit: 'Can’t deal with an accident or a broken signal.'},
        {id: 'junction-p', name: 'Traffic officer', kind: 'person', rate: {rain: 'yes', night: 'yes', surprise: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Deals with accidents, broken signals and surprises.', limit: 'Long hours standing in traffic.'}]},
    {id: 'dishes', ref: 'HR-0104', opens: '2026-11-02', closes: '2026-11-30', duties: ['Wash, dry and stack plates, bowls and glasses during lunch and dinner.', 'Keep up with the lunch rush without breaking anything.'], cat: 'cleaning', title: 'Wash the dishes at a robot restaurant', area: 'Longgang', place: 'A robot restaurant, Bantian',
      when: 'Lunch and dinner, every day', needs: ['fragile', 'pace'], success: 'Clean plates ready for every table at the lunch rush, nothing broken.', helps: 'Kitchen staff', ev: 'c004',
      apps: [
        {id: 'dishes-r', name: 'Humanoid robot', maker: 'Sample Robotics', applied: '2026-11-05', kind: 'robot', rate: {fragile: 'no', pace: 'no'}, person: 'One operator nearby', charge: 'A few hours', cost: 'High',
          pitch: 'Carries trays and draws a crowd.', limit: '“Can’t grasp, can’t place accurately, breaks when bumped.”', src: ['i42']},
        {id: 'dishes-m', name: 'Dishwasher and one worker', kind: 'machine', rate: {fragile: 'yes', pace: 'yes'}, person: 'One worker loads it', charge: 'Mains power', cost: 'Low',
          pitch: 'Washes rack after rack; the worker loads it and checks plates.', limit: 'Needs a person to load it.'},
        {id: 'dishes-p', name: 'Kitchen worker', kind: 'person', rate: {fragile: 'yes', pace: 'partly'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Washes, sorts and deals with breakages.', limit: 'Tiring work, paid about 28 yuan an hour.', note: 'Pay figure from our midterm research'}]},
    {id: 'walk', ref: 'HR-0105', opens: '2026-12-03', closes: '2026-12-31', duties: ['Meet the resident at their door and help them down the stairs.', 'Walk with them to the clinic and back.', 'Call a family member or the clinic if they feel unwell.'], cat: 'people', title: 'Walk an older neighbour to the clinic', area: 'Futian', place: 'A walk-up estate, Futian',
      when: 'Weekday mornings', needs: ['stairs', 'steady', 'talk'], success: 'They get there and back safely, and someone notices if they feel unwell.', helps: 'Older residents who live alone', ev: 'c100',
      apps: [
        {id: 'walk-r', name: 'Humanoid robot', kind: 'robot', rate: {stairs: 'no', steady: 'no', talk: 'partly'}, person: 'One operator nearby', charge: 'A few hours', cost: 'High',
          pitch: 'Walks beside them on flat ground.', limit: '“Humanoids fall over very easily now.” It can’t climb stairs.', src: ['c091', 'c100']},
        {id: 'walk-p', name: 'Community volunteer', kind: 'person', rate: {stairs: 'yes', steady: 'yes', talk: 'yes'}, person: 'Is the person', charge: 'Set times only', cost: 'Low',
          pitch: 'Steadies them on the stairs and chats on the way.', limit: 'Only free at set times.'},
        {id: 'walk-a', name: 'Wheeled robot + avatar volunteer', kind: 'robot', rate: {stairs: 'no', steady: 'no', talk: 'yes'}, person: 'A volunteer, from home', charge: 'All day', cost: 'Medium', avatar: true,
          pitch: 'A volunteer at home sees through its camera, guides the way and calls for help.', limit: 'Can’t hold someone up or climb stairs.'}]},
    {id: 'hall', ref: 'HR-0103', opens: '2026-11-20', closes: '2026-12-18', duties: ['Greet visitors and send them to the right counter.', 'Answer common questions about documents and forms.', 'Find a member of staff when a question is unusual.'], cat: 'questions', title: 'Answer questions at the service hall', area: 'Futian', place: 'District service hall, Futian',
      when: 'Opening hours, weekdays', needs: ['talk', 'surprise', 'crowds'], success: 'Visitors find the right counter first time, without queuing twice.', helps: 'Visitors, especially older people', ev: 'i06',
      apps: [
        {id: 'hall-r', name: 'Information robot', maker: 'Sample Robotics', applied: '2026-11-22', kind: 'robot', rate: {talk: 'no', surprise: 'no', crowds: 'partly'}, person: 'Staff nearby', charge: 'All day', cost: 'Medium',
          pitch: 'Greets visitors and answers the questions it was set up for.', limit: '“Ask ten questions, nine get no answer.”', src: ['i03']},
        {id: 'hall-p', name: 'Counter staff', kind: 'person', rate: {talk: 'yes', surprise: 'yes', crowds: 'partly'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Answers anything and checks documents.', limit: 'Queues at busy times.'},
        {id: 'hall-m', name: 'Touch-screen kiosk + one staff', kind: 'machine', rate: {talk: 'partly', surprise: 'partly', crowds: 'yes'}, person: 'One staff member', charge: 'Mains power', cost: 'Low',
          pitch: 'Common questions on screen; the staff member takes the rest.', limit: 'Some older visitors need help using it.'}]},
    {id: 'sweep', ref: 'HR-0106', opens: '2026-12-05', closes: '2027-01-04', duties: ['Sweep pavements, gutters and corners on the side streets.', 'Finish before 7 a.m., including on rainy days.'], cat: 'cleaning', title: 'Sweep the side streets before 7 a.m.', area: 'Nanshan', place: 'Side streets, Nanshan',
      when: 'Every morning, 5 to 7 a.m.', needs: ['corners', 'night', 'rain'], success: 'Streets clean before the morning rush, every day of the year.', helps: 'Everyone who uses the street', ev: 'c014',
      apps: [
        {id: 'sweep-r', name: 'Humanoid robot with a broom', kind: 'robot', rate: {corners: 'partly', night: 'partly', rain: 'no'}, person: 'One operator per robot', charge: '1 to 2 hours', cost: 'High',
          pitch: 'Sweeps open pavement.', limit: 'Has to recharge and cool down every 1 to 2 hours, and comes with its own operator.', src: ['i17', 'i19']},
        {id: 'sweep-m', name: 'Street-sweeper vehicle', kind: 'machine', rate: {corners: 'no', night: 'yes', rain: 'yes'}, person: 'One driver', charge: 'All shift', cost: 'Medium',
          pitch: 'Sweeps a whole road quickly.', limit: '“Lots of nooks and corners still need people.”', src: ['c013']},
        {id: 'sweep-p', name: 'Sanitation worker', kind: 'person', rate: {corners: 'yes', night: 'yes', rain: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Gets into every corner.', limit: '“It’s old men and women now; young people won’t do it.”', src: ['c014']}]},
    {id: 'guide', ref: 'HR-0107', opens: '2026-12-08', closes: '2027-01-07', duties: ['Meet blind and partially sighted passengers at the station entrance.', 'Guide them through the crowds to the right platform.', 'Know when routes change because of building works.'], cat: 'people', title: 'Guide blind passengers through a metro station', area: 'Futian', place: 'Interchange station, Futian',
      when: 'All day', needs: ['crowds', 'surprise', 'talk'], success: 'Passengers reach the right platform, even when routes change for works.', helps: 'Blind and partially sighted passengers', ev: 'c089',
      apps: [
        {id: 'guide-r', name: 'Wheeled guide robot', kind: 'robot', rate: {crowds: 'no', surprise: 'partly', talk: 'partly'}, person: 'Staff on call', charge: 'All day', cost: 'Medium',
          pitch: 'Follows fixed indoor routes. At Peking University Shenzhen Hospital, 3 guide robots replaced 4 human guides.', limit: 'Gets stuck when crowds block the way.', note: 'Hospital figure from our midterm research'},
        {id: 'guide-p', name: 'Station volunteer', kind: 'person', rate: {crowds: 'yes', surprise: 'yes', talk: 'yes'}, person: 'Is the person', charge: 'Set times only', cost: 'Low',
          pitch: 'Guides passengers and reassures them.', limit: 'Not always on shift.'},
        {id: 'guide-m', name: 'Tactile paving + audio signs', kind: 'machine', rate: {crowds: 'yes', surprise: 'no', talk: 'no'}, person: 'No one', charge: 'Always on', cost: 'Low',
          pitch: 'Always there, no staff needed.', limit: 'No help once someone is lost.'}]},
    {id: 'checks', ref: 'HR-0102', opens: '2026-12-02', closes: '2026-12-30', duties: ['Stop cars at highway checkpoints on Friday and Saturday nights.', 'Give breath tests and wave cars through.', 'Stay safe next to fast traffic.'], cat: 'streets', title: 'Run night-time drink-driving checks', area: 'Citywide', place: 'Highway checkpoints',
      when: 'Friday and Saturday nights', needs: ['night', 'rain', 'surprise'], success: 'Checks run every weekend night and no officer is hurt by passing traffic.', helps: 'Traffic police officers', ev: 'c038',
      apps: [
        {id: 'checks-r', name: 'Humanoid robot + remote operator', kind: 'robot', rate: {night: 'partly', rain: 'no', surprise: 'partly'}, person: 'One remote operator', charge: 'A few hours', cost: 'High',
          pitch: 'Stands in the dangerous spot while its operator stays at a safe distance.', limit: 'Can’t give a breath test on its own yet. Rain use is “still lacking”.', src: ['i35']},
        {id: 'checks-p', name: 'Traffic police officer', kind: 'person', rate: {night: 'yes', rain: 'yes', surprise: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Tests drivers and makes arrests.', limit: 'Stands next to fast traffic at night.'},
        {id: 'checks-m', name: 'Speed camera + warning signs', kind: 'machine', rate: {night: 'yes', rain: 'yes', surprise: 'no'}, person: 'No one', charge: 'Always on', cost: 'Low',
          pitch: 'Slows cars down, 24 hours a day.', limit: 'Can’t stop or test anyone.'}]}
  ],
  // Example starting state, so the demo isn't empty. "Reset demo" returns to this.
  seed: {
    stages: {'junction-r': 'trial', 'junction-m': 'trial', 'hall-r': 'declined', 'hall-m': 'trial', 'hall-p': 'trial', 'dishes-m': 'hired', 'dishes-r': 'declined', 'dishes-p': 'declined'},
    trials: {'junction-r': true, 'junction-m': true, 'dishes-m': true, 'dishes-p': true},
    declines: {
      'hall-r': {reasons: ['unexpected', 'simpler'], note: 'Older visitors gave up after the second question.', at: '2026-12-04'},
      'dishes-r': {reasons: ['conditions', 'operator'], note: 'It dropped plates when the kitchen got busy, and it needed its operator the whole time.', at: '2026-11-28'},
      'dishes-p': {reasons: ['cost'], note: 'We chose the dishwasher with one worker instead.', at: '2026-11-28'}
    }
  }
};
