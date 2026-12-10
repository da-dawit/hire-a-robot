// Hire-a-Robot example data.
// Each job comes from a real public comment (ev); research.js holds the quotes and how many
// other comments asked for the same thing. Where an applicant's limits are quoted, src lists
// the research quotes they come from. Ratings, costs and trial results are examples.
window.HAR = {
  // What a job can need. Applicants are rated yes / partly / no on each need of the job.
  caps: {
    rain:     {label: 'Works in rain', icon: 'cloud-rain'},
    night:    {label: 'Works at night', icon: 'moon'},
    surprise: {label: 'Handles the unexpected', icon: 'alert-triangle'},
    crowds:   {label: 'Copes with crowds', icon: 'users-group'},
    talk:     {label: 'Answers questions', icon: 'message-question'},
    fragile:  {label: 'Handles fragile things', icon: 'glass-full'},
    pace:     {label: 'Keeps up at busy times', icon: 'clock'},
    stairs:   {label: 'Stairs and kerbs', icon: 'stairs'},
    steady:   {label: 'Can steady a person', icon: 'hand-stop'},
    corners:  {label: 'Reaches every corner', icon: 'target'}
  },
  cats: {
    streets: {label: 'Streets and traffic', icon: 'traffic-lights'},
    people:  {label: 'Helping people', icon: 'walk'},
    questions: {label: 'Answering questions', icon: 'message-2'},
    cleaning: {label: 'Kitchens and cleaning', icon: 'building-store'}
  },
  districts: ['Bao’an', 'Dapeng', 'Futian', 'Guangming', 'Longgang', 'Longhua', 'Luohu', 'Nanshan', 'Pingshan', 'Qianhai', 'Yantian'],
  reasons: [
    {id: 'simpler', text: 'A simpler option does it better'},
    {id: 'conditions', text: 'Can’t cope with the conditions'},
    {id: 'unexpected', text: 'Can’t handle the unexpected'},
    {id: 'operator', text: 'Still needs a person beside it'},
    {id: 'safety', text: 'Not safe enough around people'},
    {id: 'show', text: 'It’s for show, not for the job'},
    {id: 'cost', text: 'Costs too much for what it does'}
  ],
  jobs: [
    {id: 'junction', ref: 'HR-0101', cat: 'streets', title: 'Direct traffic at a busy junction', area: 'Longgang', place: 'A busy junction, Longgang',
      when: 'Rush hours, every day', needs: ['rain', 'night', 'surprise'], success: 'Traffic keeps moving at rush hour, in any weather, with no collisions.', helps: 'Drivers, cyclists and people crossing', ev: 'c047',
      apps: [
        {id: 'junction-r', name: 'Humanoid traffic robot', kind: 'robot', rate: {rain: 'no', night: 'partly', surprise: 'no'}, person: 'Someone nearby with a remote', charge: 'A few hours', cost: 'High',
          pitch: 'Signals with its arms and gets drivers’ attention.', limit: '“It’s all controlled by someone nearby with a remote.” Outdoor and rain use is “still lacking”.', src: ['c008', 'i35']},
        {id: 'junction-m', name: 'Smarter traffic light', kind: 'machine', rate: {rain: 'yes', night: 'yes', surprise: 'no'}, person: 'No one', charge: 'Mains power', cost: 'Low',
          pitch: 'Works 24 hours a day, rain or shine.', limit: 'Can’t deal with an accident or a broken signal.'},
        {id: 'junction-p', name: 'Traffic officer', kind: 'person', rate: {rain: 'yes', night: 'yes', surprise: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Deals with accidents, broken signals and surprises.', limit: 'Long hours standing in traffic.'}]},
    {id: 'dishes', ref: 'HR-0104', cat: 'cleaning', title: 'Wash the dishes at a robot restaurant', area: 'Longgang', place: 'A robot restaurant, Bantian',
      when: 'Lunch and dinner, every day', needs: ['fragile', 'pace'], success: 'Clean plates ready for every table at the lunch rush, nothing broken.', helps: 'Kitchen staff', ev: 'c004',
      apps: [
        {id: 'dishes-r', name: 'Humanoid robot', kind: 'robot', rate: {fragile: 'no', pace: 'no'}, person: 'One operator nearby', charge: 'A few hours', cost: 'High',
          pitch: 'Carries trays and draws a crowd.', limit: '“Can’t grasp, can’t place accurately, breaks when bumped.”', src: ['i42']},
        {id: 'dishes-m', name: 'Dishwasher and one worker', kind: 'machine', rate: {fragile: 'yes', pace: 'yes'}, person: 'One worker loads it', charge: 'Mains power', cost: 'Low',
          pitch: 'Washes rack after rack; the worker loads it and checks plates.', limit: 'Needs a person to load it.'},
        {id: 'dishes-p', name: 'Kitchen worker', kind: 'person', rate: {fragile: 'yes', pace: 'partly'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Washes, sorts and deals with breakages.', limit: 'Tiring work, paid about 28 yuan an hour.', note: 'Pay figure from our midterm research'}]},
    {id: 'walk', ref: 'HR-0105', cat: 'people', title: 'Walk an older neighbour to the clinic', area: 'Futian', place: 'A walk-up estate, Futian',
      when: 'Weekday mornings', needs: ['stairs', 'steady', 'talk'], success: 'They get there and back safely, and someone notices if they feel unwell.', helps: 'Older residents who live alone', ev: 'c100',
      apps: [
        {id: 'walk-r', name: 'Humanoid robot', kind: 'robot', rate: {stairs: 'no', steady: 'no', talk: 'partly'}, person: 'One operator nearby', charge: 'A few hours', cost: 'High',
          pitch: 'Walks beside them on flat ground.', limit: '“Humanoids fall over very easily now.” It can’t climb stairs.', src: ['c091', 'c100']},
        {id: 'walk-p', name: 'Community volunteer', kind: 'person', rate: {stairs: 'yes', steady: 'yes', talk: 'yes'}, person: 'Is the person', charge: 'Set times only', cost: 'Low',
          pitch: 'Steadies them on the stairs and chats on the way.', limit: 'Only free at set times.'},
        {id: 'walk-a', name: 'Wheeled robot + avatar volunteer', kind: 'robot', rate: {stairs: 'no', steady: 'no', talk: 'yes'}, person: 'A volunteer, from home', charge: 'All day', cost: 'Medium', avatar: true,
          pitch: 'A volunteer at home sees through its camera, guides the way and calls for help.', limit: 'Can’t hold someone up or climb stairs.'}]},
    {id: 'hall', ref: 'HR-0103', cat: 'questions', title: 'Answer questions at the service hall', area: 'Futian', place: 'District service hall, Futian',
      when: 'Opening hours, weekdays', needs: ['talk', 'surprise', 'crowds'], success: 'Visitors find the right counter first time, without queuing twice.', helps: 'Visitors, especially older people', ev: 'i06',
      apps: [
        {id: 'hall-r', name: 'Information robot', kind: 'robot', rate: {talk: 'no', surprise: 'no', crowds: 'partly'}, person: 'Staff nearby', charge: 'All day', cost: 'Medium',
          pitch: 'Greets visitors and answers the questions it was set up for.', limit: '“Ask ten questions, nine get no answer.”', src: ['i03']},
        {id: 'hall-p', name: 'Counter staff', kind: 'person', rate: {talk: 'yes', surprise: 'yes', crowds: 'partly'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Answers anything and checks documents.', limit: 'Queues at busy times.'},
        {id: 'hall-m', name: 'Touch-screen kiosk + one staff', kind: 'machine', rate: {talk: 'partly', surprise: 'partly', crowds: 'yes'}, person: 'One staff member', charge: 'Mains power', cost: 'Low',
          pitch: 'Common questions on screen; the staff member takes the rest.', limit: 'Some older visitors need help using it.'}]},
    {id: 'sweep', ref: 'HR-0106', cat: 'cleaning', title: 'Sweep the side streets before 7 a.m.', area: 'Nanshan', place: 'Side streets, Nanshan',
      when: 'Every morning, 5 to 7 a.m.', needs: ['corners', 'night', 'rain'], success: 'Streets clean before the morning rush, every day of the year.', helps: 'Everyone who uses the street', ev: 'c014',
      apps: [
        {id: 'sweep-r', name: 'Humanoid robot with a broom', kind: 'robot', rate: {corners: 'partly', night: 'partly', rain: 'no'}, person: 'One operator per robot', charge: '1 to 2 hours', cost: 'High',
          pitch: 'Sweeps open pavement.', limit: 'Has to recharge and cool down every 1 to 2 hours, and comes with its own operator.', src: ['i17', 'i19']},
        {id: 'sweep-m', name: 'Street-sweeper vehicle', kind: 'machine', rate: {corners: 'no', night: 'yes', rain: 'yes'}, person: 'One driver', charge: 'All shift', cost: 'Medium',
          pitch: 'Sweeps a whole road quickly.', limit: '“Lots of nooks and corners still need people.”', src: ['c013']},
        {id: 'sweep-p', name: 'Sanitation worker', kind: 'person', rate: {corners: 'yes', night: 'yes', rain: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Gets into every corner.', limit: '“It’s old men and women now; young people won’t do it.”', src: ['c014']}]},
    {id: 'guide', ref: 'HR-0107', cat: 'people', title: 'Guide blind passengers through a metro station', area: 'Futian', place: 'Interchange station, Futian',
      when: 'All day', needs: ['crowds', 'surprise', 'talk'], success: 'Passengers reach the right platform, even when routes change for works.', helps: 'Blind and partially sighted passengers', ev: 'c089',
      apps: [
        {id: 'guide-r', name: 'Wheeled guide robot', kind: 'robot', rate: {crowds: 'no', surprise: 'partly', talk: 'partly'}, person: 'Staff on call', charge: 'All day', cost: 'Medium',
          pitch: 'Follows fixed indoor routes. At Peking University Shenzhen Hospital, 3 guide robots replaced 4 human guides.', limit: 'Gets stuck when crowds block the way.', note: 'Hospital figure from our midterm research'},
        {id: 'guide-p', name: 'Station volunteer', kind: 'person', rate: {crowds: 'yes', surprise: 'yes', talk: 'yes'}, person: 'Is the person', charge: 'Set times only', cost: 'Low',
          pitch: 'Guides passengers and reassures them.', limit: 'Not always on shift.'},
        {id: 'guide-m', name: 'Tactile paving + audio signs', kind: 'machine', rate: {crowds: 'yes', surprise: 'no', talk: 'no'}, person: 'No one', charge: 'Always on', cost: 'Low',
          pitch: 'Always there, no staff needed.', limit: 'No help once someone is lost.'}]},
    {id: 'checks', ref: 'HR-0102', cat: 'streets', title: 'Run night-time drink-driving checks', area: 'Citywide', place: 'Highway checkpoints',
      when: 'Friday and Saturday nights', needs: ['night', 'rain', 'surprise'], success: 'Checks run every weekend night and no officer is hurt by passing traffic.', helps: 'Traffic police officers', ev: 'c038',
      apps: [
        {id: 'checks-r', name: 'Humanoid robot + remote operator', kind: 'robot', rate: {night: 'partly', rain: 'no', surprise: 'partly'}, person: 'One remote operator', charge: 'A few hours', cost: 'High',
          pitch: 'Stands in the dangerous spot while its operator stays at a safe distance.', limit: 'Can’t give a breath test on its own yet. Rain use is “still lacking”.', src: ['i35']},
        {id: 'checks-p', name: 'Traffic police officer', kind: 'person', rate: {night: 'yes', rain: 'yes', surprise: 'yes'}, person: 'Is the person', charge: '8-hour shifts', cost: 'Medium',
          pitch: 'Tests drivers and makes arrests.', limit: 'Stands next to fast traffic at night.'},
        {id: 'checks-m', name: 'Speed camera + warning signs', kind: 'machine', rate: {night: 'yes', rain: 'yes', surprise: 'no'}, person: 'No one', charge: 'Always on', cost: 'Low',
          pitch: 'Slows cars down, 24 hours a day.', limit: 'Can’t stop or test anyone.'}]}
  ],
  // Example starting state, so the hiring board isn't empty. "Reset demo" returns to this.
  seed: {
    stages: {'junction-r': 'trial', 'junction-m': 'trial', 'hall-r': 'declined', 'hall-m': 'trial', 'dishes-m': 'hired', 'dishes-r': 'declined'},
    trials: {'junction-r': true, 'junction-m': true},
    declines: {'hall-r': {reasons: ['unexpected', 'simpler'], note: 'Older visitors gave up after the second question.'}, 'dishes-r': {reasons: ['conditions', 'operator'], note: ''}}
  }
};
