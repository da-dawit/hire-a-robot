// Hire-a-Robot example data.
// Each job comes from a real public comment (ev). Where an applicant's limits are quoted,
// src lists the research quotes they come from (see research.js). Everything else is an example.
window.HAR = {
  closes: '2027-02-04',
  areas: ['Citywide', 'Futian', 'Longgang', 'Nanshan'],
  types: ['Traffic and streets', 'Helping people', 'Answering questions', 'Kitchens and cleaning'],
  districts: ['Bao’an', 'Dapeng', 'Futian', 'Guangming', 'Longgang', 'Longhua', 'Luohu', 'Nanshan', 'Pingshan', 'Qianhai', 'Yantian'],
  hard: ['Outdoors in rain or heat', 'Crowds', 'Stairs, kerbs or uneven ground', 'Talking with older people or children', 'Unusual questions', 'Heavy or fragile things', 'Working at night'],
  reasons: [
    {id: 'simpler', text: 'A simpler machine or a person would do it better'},
    {id: 'conditions', text: 'It can’t cope with the conditions here', hint: 'For example rain, darkness, crowds, stairs or kerbs'},
    {id: 'unexpected', text: 'It can’t answer questions or deal with the unexpected'},
    {id: 'safety', text: 'It isn’t safe enough around people'},
    {id: 'operator', text: 'It still needs a person beside it'},
    {id: 'show', text: 'It’s there for show, not for the job'},
    {id: 'cost', text: 'It costs too much for what it does'},
    {id: 'other', text: 'Another reason'}
  ],
  jobs: [
    {id: 'junction', ref: 'HR-0101', title: 'Direct traffic at a busy junction', area: 'Longgang', place: 'A busy junction in Longgang', type: 'Traffic and streets',
      when: 'Rush hours, every day, in all weather', helps: 'Drivers, cyclists and people crossing', hard: ['Outdoors in rain or heat', 'Accidents and broken signals'], ev: 'c047',
      apps: [
        {name: 'Humanoid traffic robot', kind: 'robot', can: 'Signals with its arms and gets drivers’ attention', cant: '“It’s all controlled by someone nearby with a remote.” Working outdoors and in rain is “still lacking”.', src: ['c008', 'i35'], beside: 'Someone nearby with a remote control'},
        {name: 'Traffic light', kind: 'machine', can: 'Works 24 hours a day, rain or shine', cant: 'Can’t deal with an accident or a broken signal', beside: 'No one'},
        {name: 'Traffic officer', kind: 'person', can: 'Deals with accidents, broken signals and surprises', cant: 'Long hours standing in traffic', beside: 'Is the person'}]},
    {id: 'checks', ref: 'HR-0102', title: 'Run night-time drink-driving checks', area: 'Citywide', place: 'Highway checkpoints', type: 'Traffic and streets',
      when: 'Friday and Saturday nights', helps: 'Traffic police officers', hard: ['Working at night', 'Fast traffic'], ev: 'c038',
      apps: [
        {name: 'Humanoid robot with a remote operator', kind: 'robot', can: 'Stands in the dangerous spot while its operator stays at a safe distance', cant: 'Can’t give a breath test on its own yet. Rain is a weak point: still “lacking”.', src: ['i35'], beside: 'One remote operator'},
        {name: 'Traffic police officer', kind: 'person', can: 'Tests drivers and makes arrests', cant: 'Stands next to fast traffic at night', beside: 'Is the person'},
        {name: 'Speed camera and warning signs', kind: 'machine', can: 'Slows cars down, 24 hours a day', cant: 'Can’t stop or test anyone', beside: 'No one'}]},
    {id: 'hall', ref: 'HR-0103', title: 'Answer questions at the district service hall', area: 'Futian', place: 'A district government service hall', type: 'Answering questions',
      when: 'Opening hours, Monday to Friday', helps: 'Visitors, especially older people', hard: ['Unusual questions', 'Talking with older people or children'], ev: 'i06',
      apps: [
        {name: 'Information robot', kind: 'robot', can: 'Greets visitors and answers questions it was set up for', cant: '“Ask ten questions, nine get no answer.”', src: ['i03'], beside: 'Staff nearby'},
        {name: 'Counter staff', kind: 'person', can: 'Answers anything and checks documents', cant: 'Queues at busy times', beside: 'Is the person'},
        {name: 'Touch-screen kiosk and one staff member', kind: 'machine', can: 'Common questions on screen; the staff member takes the rest', cant: 'Some older visitors need help using it', beside: 'One staff member'}]},
    {id: 'dishes', ref: 'HR-0104', title: 'Wash the dishes at a robot restaurant', area: 'Longgang', place: 'A robot restaurant in Bantian', type: 'Kitchens and cleaning',
      when: 'Lunch and dinner, every day', helps: 'Kitchen staff', hard: ['Heavy or fragile things', 'The lunch rush'], ev: 'c004',
      apps: [
        {name: 'Humanoid robot', kind: 'robot', can: 'Carries trays to tables and draws a crowd', cant: '“Can’t grasp, can’t place accurately, breaks when bumped.”', src: ['i42'], beside: 'Usually one operator nearby'},
        {name: 'Dishwasher and one kitchen worker', kind: 'machine', can: 'Washes rack after rack; the worker loads it and checks the plates', cant: 'Needs a person to load it', beside: 'One worker'},
        {name: 'Kitchen worker', kind: 'person', can: 'Washes, sorts and deals with breakages', cant: 'Tiring work, paid about 28 yuan an hour', note: 'Pay figure from our midterm research', beside: 'Is the person'}]},
    {id: 'walk', ref: 'HR-0105', title: 'Walk with an older neighbour to the clinic', area: 'Futian', place: 'A walk-up housing estate in Futian', type: 'Helping people',
      when: 'Weekday mornings', helps: 'Older residents who live alone', hard: ['Stairs, kerbs or uneven ground', 'Risk of falls'], ev: 'c100',
      apps: [
        {name: 'Humanoid robot', kind: 'robot', can: 'Walks beside them on flat ground', cant: '“Humanoids fall over very easily now.” It can’t climb stairs.', src: ['c091', 'c100'], beside: 'Usually one operator nearby'},
        {name: 'Community volunteer', kind: 'person', can: 'Steadies them on the stairs and chats on the way', cant: 'Only free at set times', beside: 'Is the person'},
        {name: 'Wheeled robot with an avatar volunteer', kind: 'robot', can: 'A volunteer at home sees through its camera, guides the way and calls for help', cant: 'Can’t hold someone up', beside: 'One volunteer, from home', avatar: true}]},
    {id: 'sweep', ref: 'HR-0106', title: 'Sweep the side streets before 7 a.m.', area: 'Nanshan', place: 'Side streets in Nanshan', type: 'Kitchens and cleaning',
      when: 'Every morning, 5 to 7 a.m.', helps: 'Everyone who uses the street', hard: ['Corners and kerbs', 'Every day, all year'], ev: 'c014',
      apps: [
        {name: 'Humanoid robot with a broom', kind: 'robot', can: 'Sweeps open pavement', cant: 'Has to recharge and cool down every 1 to 2 hours, and comes with its own operator.', src: ['i17', 'i19'], beside: 'One operator for each robot'},
        {name: 'Street-sweeper vehicle', kind: 'machine', can: 'Sweeps a whole road quickly', cant: '“Lots of nooks and corners still need people.”', src: ['c013'], beside: 'One driver'},
        {name: 'Sanitation worker', kind: 'person', can: 'Gets into every corner', cant: '“It’s old men and women now; young people won’t do it.”', src: ['c014'], beside: 'Is the person'}]},
    {id: 'guide', ref: 'HR-0107', title: 'Guide blind passengers through a metro station', area: 'Futian', place: 'A large interchange station in Futian', type: 'Helping people',
      when: 'All day', helps: 'Blind and partially sighted passengers', hard: ['Crowds', 'Routes that change during works'], ev: 'c089',
      apps: [
        {name: 'Wheeled guide robot', kind: 'robot', can: 'Follows fixed indoor routes many times a day. At Peking University Shenzhen Hospital, 3 guide robots replaced 4 human guides.', note: 'Hospital figure from our midterm research', cant: 'Gets stuck when crowds block the way', beside: 'Staff on call'},
        {name: 'Station volunteer', kind: 'person', can: 'Guides passengers and reassures them', cant: 'Not always on shift', beside: 'Is the person'},
        {name: 'Tactile paving and audio signs', kind: 'machine', can: 'Always there, no staff needed', cant: 'No help once someone is lost', beside: 'No one'}]}
  ]
};
