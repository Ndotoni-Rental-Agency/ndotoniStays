// Stay guides for ndotonistays.com. Inline text supports **bold** and [link text](/href).
// Keep claims checkable: listings below each guide come from live search, not an editorial ranking.

export type Block =
  | { p: string }
  | { list: string[]; ordered?: boolean }
  | { checklist: string[] }
  | { tip: string; title?: string }
  | { warn: string; title?: string }
  | { table: { head: string[]; rows: string[][]; caption?: string } };

export type StayGuide = {
  slug: string; title: string; description: string; category: string; date: string; updated?: string;
  region: string; stayCategory: string;
  /** Index into ./photography; guides without one get a typographic cover so photos never repeat. */
  photo?: number;
  intro: string;
  takeaways: string[];
  sections: { title: string; blocks: Block[] }[];
  faqs: { q: string; a: string }[];
};

export const blogPosts: StayGuide[] = [
  {
    slug: 'short-stay-apartments-dar-es-salaam',
    title: 'Short-stay apartments in Dar es Salaam: how to choose',
    description: 'Compare location, the full booking total and the amenities you will actually use before choosing a furnished stay in Dar es Salaam.',
    category: 'City stays', date: '2026-11-07', updated: '2026-12-10', region: 'Dar es Salaam', stayCategory: 'NIGHTLY_STAY', photo: 0,
    intro: 'Before you compare sofas and swimming pools, put your main destination on a map. An apartment can look close to a meeting, hospital or family event and still mean a difficult journey at the time you need to travel. Start with the route, then compare the total charge and the room details.',
    takeaways: [
      'Pick the area by your itinerary, not by the neighbourhood’s reputation.',
      'Compare options using the same dates and guest count, so totals are comparable.',
      'Confirm Wi-Fi, water, power backup and check-in time with the host.',
      'Read the cancellation terms before you pay.',
    ],
    sections: [
      {
        "title": "Send the same brief to each host",
        "blocks": [
          {
            "p": "Write down your dates, the number of adults and children, your main destination and the most you can spend for the whole visit. Use those same details when comparing apartments so you are comparing the same trip."
          },
          {
            "tip": "“I need a stay from [arrival] to [departure] for [guests]. I will travel to [destination] at [time]. My total budget is [amount and currency]. Can you confirm the full charge, location pin and check-in arrangements?”",
            "title": "A useful first enquiry"
          },
          {
            "p": "[Browse Dar es Salaam stays](/places-to-stay/dar-es-salaam), or use the date search to narrow the options. If you want to invite visitors or hold a celebration, read the [house-party guide](/blog/party-venues-dar-es-salaam) before booking."
          }
        ]
      },

      { title: 'Start with where you need to be', blocks: [
        { p: 'List the places you will visit most — an office, family, a hospital, an event venue — and the times you need to get there. Then look at each property’s location against that list.' },
        { table: { head: ['If your trip is mostly…', 'Start looking around'], rows: [
          ['Offices, embassies, restaurants on the peninsula', 'Masaki, Oyster Bay, Msasani'],
          ['Central and northern business areas', 'Mikocheni, Kinondoni, Mwenge'],
          ['The city centre and port', 'City Centre, Upanga, Kariakoo'],
          ['The northern beaches', 'Mbezi Beach, Kunduchi, Tegeta'],
          ['The airport or an early flight', 'Areas near Julius Nyerere International Airport'],
        ], caption: 'A starting point only — journey times depend heavily on the hour.' } },
        { tip: 'Ask the host how long the trip to your main destination takes at your actual travel time. Rush-hour and midday journeys can be very different.', title: 'Ask about the commute' },
      ] },
      { title: 'Compare the whole stay, not the nightly rate', blocks: [
        { p: 'Enter the same dates and guest count for each option and compare the **final booking total**. A displayed nightly rate is a starting point; cleaning fees, extra guests and longer stays can change the total.' },
        { checklist: [
          'Final total for your exact dates',
          'Cancellation terms and deadline',
          'Check-in and check-out times, and whether late arrival is possible',
          'Whether cleaning, laundry and drinking water are included',
        ] },
      ] },
      { title: 'Confirm the amenities you will use', blocks: [
        { checklist: [
          '**Working:** Wi-Fi in the unit, a table, enough sockets.',
          '**Power:** is there a generator, inverter or other backup?',
          '**Water:** is there a storage tank or reliable supply?',
          '**Comfort:** air conditioning in the bedroom, not just the living room.',
          '**Access:** stairs, lift and bathroom layout if step-free access matters.',
          '**Parking:** secure parking if you will have a car.',
        ] },
        { p: 'Amenities listed on a page are the host’s description. When something matters for your trip, message the host and get the answer in writing in the chat.' },
      ] },
    ],
    faqs: [
      { q: 'Which area is best for a first visit to Dar es Salaam?', a: 'It depends on where you need to be. Many visitors stay on the Msasani peninsula or in Mikocheni for easy access to restaurants and offices, but choose by your itinerary and travel times.' },
      { q: 'Can I message the host before booking?', a: 'Yes. Use the listing page to ask questions about access, amenities and check-in before you pay.' },
    ],
  },
  {
    "slug": "monthly-furnished-stays-dar-es-salaam",
    "title": "Furnished monthly stays in Dar es Salaam: compare the full cost",
    "description": "What is included in a month’s stay? Compare electricity, cleaning, internet and date-change terms before booking a furnished apartment.",
    "category": "Longer stays",
    "date": "2026-11-07",
    "region": "Dar es Salaam",
    "stayCategory": "NIGHTLY_STAY",
    "photo": 1,
    "intro": "Thirty nights at an apartment is a different purchase from a weekend away. You will buy groceries, do laundry and probably need somewhere to work. Before agreeing a monthly stay in Dar, ask for one quote covering your exact dates and a written list of what you will pay separately.",
    "takeaways": [
      "Compare the total for the same dates, not a nightly rate multiplied by 30.",
      "Ask who pays for LUKU, water, internet and cleaning.",
      "Check the furniture and appliances in the actual unit you will occupy.",
      "Agree extension and early-departure terms before paying."
    ],
    "sections": [
      {
        "title": "Ask for a quote with the extras separated",
        "blocks": [
          {
            "p": "A monthly quote may include different services from a short booking at the same property. Send your arrival and departure dates, the number of people staying and any visitors you expect. Ask the host to separate the accommodation charge from other costs."
          },
          {
            "table": {
              "head": [
                "Cost",
                "Ask the host"
              ],
              "rows": [
                [
                  "Electricity",
                  "Is LUKU included, capped at a stated amount, or bought by the guest?"
                ],
                [
                  "Water and internet",
                  "Are these included for the full stay? Are there usage limits?"
                ],
                [
                  "Cleaning and linen",
                  "How many visits or changes are included, and what costs extra?"
                ],
                [
                  "Laundry",
                  "Is there a working machine, or a separate laundry charge?"
                ],
                [
                  "Deposits and fees",
                  "What is payable, when, and under what conditions is it returned?"
                ]
              ]
            }
          },
          {
            "p": "Keep the quote with your booking confirmation. If a service is important to your budget, ask for an amount or a clear rule rather than “we will sort it out later”."
          }
        ]
      },
      {
        "title": "Check the unit you will live in",
        "blocks": [
          {
            "p": "Photos of a building or a similar apartment are not enough for a month. Ask which unit is being offered and request current photos of its kitchen, bathroom and sleeping area."
          },
          {
            "checklist": [
              "A fridge and cooking equipment suitable for your meals",
              "A table and chair if you will work or study",
              "Storage for clothes and somewhere to dry laundry",
              "Working fans or air conditioning, and how their electricity is paid",
              "Water supply and the arrangement during an outage"
            ]
          },
          {
            "p": "If you need internet for calls, ask about coverage at the desk rather than only in the reception area. Check your own phone signal when you visit."
          }
        ]
      },
      {
        "title": "Agree what happens when your dates change",
        "blocks": [
          {
            "p": "An extension is a new availability question: the apartment may already have another booking. Ask when you must confirm extra nights, what rate would apply and whether moving to another unit is a possibility."
          },
          {
            "p": "For an early departure, read the booking’s cancellation terms and ask which charges would remain payable. Do not assume that a quoted monthly price will simply be divided by the nights used."
          },
          {
            "title": "Before you confirm",
            "tip": "“Please confirm the full total for [dates], the bills I pay separately, the cleaning schedule and the terms if I leave early or need another week.”"
          }
        ]
      },
      {
        "title": "Compare a longer rental as a separate option",
        "blocks": [
          {
            "p": "If your plans extend beyond a short visit, compare the monthly stay with a [long-term rental on Ndotoni](https://www.ndotoni.com/search). Check the furniture, advance rent, deposit, bills and moving costs on each option. A lower advertised monthly rent does not by itself tell you which needs less money upfront."
          },
          {
            "p": "[Browse Dar stays](/places-to-stay/dar-es-salaam) and use your full dates when checking availability."
          }
        ]
      }
    ],
    "faqs": [
      {
        "q": "Is a monthly discount automatic?",
        "a": "Do not assume one applies. Check the total shown for your full dates and confirm any separate monthly offer with the host before booking."
      },
      {
        "q": "Can I view the apartment first?",
        "a": "Ask whether a viewing can be arranged. Confirm the exact unit and appointment before travelling; an occupied apartment may not be available to view immediately."
      }
    ],
    "updated": "2026-12-10"
  },
  {
    "slug": "beach-stays-dar-es-salaam",
    "title": "Beach stays in Dar es Salaam: sea view or beach access?",
    "description": "Check the walk to the beach, access charges, transport and facilities before choosing a coastal stay in Dar es Salaam.",
    "category": "Beach escapes",
    "date": "2026-11-07",
    "region": "Dar es Salaam",
    "stayCategory": "BEACH",
    "intro": "A balcony facing the sea does not tell you how to reach the beach. There may be a road, another property or a paid entrance between the apartment and the shore. Before booking a coastal stay in Dar, ask the host to explain the actual route you will take.",
    "takeaways": [
      "Ask for the route to the shore, not just a distance on the map.",
      "Confirm whether beach or pool access has a separate charge.",
      "Plan transport and meals as well as the room.",
      "Check visitor rules if friends will join you for the day."
    ],
    "sections": [
      {
        "title": "Find out what “near the beach” means",
        "blocks": [
          {
            "table": {
              "head": [
                "Listing detail",
                "What is still worth asking"
              ],
              "rows": [
                [
                  "Sea view",
                  "Can you reach the beach from the property, and by which entrance?"
                ],
                [
                  "Beachfront",
                  "Is there direct guest access, or a boundary or restricted area?"
                ],
                [
                  "Walking distance",
                  "Is the route practical with children, bags or after dark?"
                ],
                [
                  "Pool shown in photos",
                  "Is this pool included for this unit and these dates?"
                ]
              ]
            }
          },
          {
            "p": "Ask for a recent photo or a description of the access route. If you plan to spend most of the day by the water, check where toilets, shade and food are available."
          }
        ]
      },
      {
        "title": "Choose the coast around your journey",
        "blocks": [
          {
            "p": "Compare the pin for the stay with where your group is coming from and where you need to go afterwards. For Kigamboni, decide whether your journey will use the bridge or ferry; for northern coastal stays, check the route to the particular property rather than treating every beach area as the same destination."
          },
          {
            "p": "Ask about the final approach, parking and transport for the return journey. If you will arrive late, confirm who will open the gate and whether you can get food at that time."
          },
          {
            "p": "[Browse Dar es Salaam stays](/places-to-stay/dar-es-salaam), then compare the exact locations of the coastal options."
          }
        ]
      },
      {
        "title": "Separate a day out from an overnight booking",
        "blocks": [
          {
            "p": "Tell the host if friends will visit without sleeping over. Ask for the permitted visitor count, visiting hours and any extra charges. For a birthday or gathering, read the [party-booking guide](/blog/party-venues-dar-es-salaam) and get event permission separately."
          },
          {
            "checklist": [
              "Access and charges for the beach, pool or nearby venue",
              "Kitchen equipment, drinking water and food arrangements",
              "Shower facilities and towels after swimming",
              "Visitor rules, parking and departure time"
            ]
          }
        ]
      },
      {
        "title": "Ask about conditions for your dates",
        "blocks": [
          {
            "p": "Ask the host about current beach access and local conditions, and seek local advice before entering the water. Do not infer swimming conditions from a sunny listing photo."
          },
          {
            "p": "For children, look closely at how the house, pool and open water are separated. Confirm who will supervise them and choose a setup that works for your group."
          },
          {
            "title": "A useful enquiry",
            "tip": "“We are [guests] visiting on [dates]. Is beach and pool access included? Please describe the route to the shore, any entry charges and the rules for day visitors.”"
          }
        ]
      }
    ],
    "faqs": [
      {
        "q": "Does the beach category guarantee private access?",
        "a": "No. Check the access arrangement for the individual listing. A category label does not explain ownership, entry charges or swimming conditions."
      },
      {
        "q": "Can I book only for the day?",
        "a": "Ask the host whether day use is offered and what hours and charges apply. An overnight rate is not a day-use quote."
      }
    ],
    "updated": "2026-12-10"
  },
  {
    slug: 'where-to-stay-dodoma-business',
    title: 'Where to stay in Dodoma for a business trip',
    description: 'Choose a Dodoma stay around your meeting location, working needs and arrival schedule.',
    category: 'Business travel', date: '2026-11-07', updated: '2026-12-10', region: 'Dodoma', stayCategory: 'NIGHTLY_STAY', photo: 2,
    intro: 'Start with the address of your appointment. “Dodoma” alone is not enough to choose a room: a listing that suits a visit to the city centre may mean a different journey for work in Mtumba. Compare the property pin with the place you need to reach, then check arrival arrangements and the facilities you will use.',
    takeaways: [
      'Choose by distance to your meeting venue, not by the city name.',
      'Confirm Wi-Fi, a workspace and power backup directly with the host.',
      'If you need a receipt or invoice for your employer, ask before booking.',
      'Book early around busy periods such as Parliament sessions.',
    ],
    sections: [
      {
        "title": "Compare the address before the room photos",
        "blocks": [
          {
            "p": "Save the pin for your office, conference or appointment and open each property location beside it. Ask the host to confirm the entrance and street, particularly if you will arrive after dark. Do not assume a hotel name or neighbourhood label tells you the journey time."
          },
          {
            "table": {
              "head": [
                "If you need…",
                "Ask before booking"
              ],
              "rows": [
                [
                  "An early start",
                  "Can I leave at my required time, and can transport be arranged?"
                ],
                [
                  "A late arrival",
                  "Who will meet me, and how will I get in if my bus or flight is delayed?"
                ],
                [
                  "A place to work",
                  "Is there a desk or table in my room, and does Wi-Fi reach it?"
                ],
                [
                  "Documents for work",
                  "What receipt or invoice can be issued for this booking?"
                ]
              ]
            }
          },
          {
            "p": "[Compare places to stay in Dodoma](/places-to-stay/dodoma). Check the exact room as well as the property: air conditioning, bathrooms and workspaces may differ between units."
          }
        ]
      },
      {
        "title": "Ask for a quote for your whole visit",
        "blocks": [
          {
            "p": "Send the same dates and guest count to each host. Compare the total payable, what is included and the cancellation terms. If your work dates may move, ask how a date change would affect the price before choosing a non-refundable option."
          }
        ]
      },

      { title: 'Plan around your appointments', blocks: [
        { p: 'Check each property’s location against your meeting venue. Ask the host about taxis or ride-hailing in the area, parking, and access for an early departure or late arrival.' },
        { tip: 'Demand for accommodation can rise when Parliament is in session or a large conference is on. If your dates overlap, book early.', title: 'Timing' },
      ] },
      { title: 'Confirm working facilities directly', blocks: [
        { checklist: [
          'Wi-Fi in the unit (and what happens during an outage)',
          'A table and chair suitable for working',
          'Enough power sockets near the workspace',
          'A quiet room for calls',
          'Whether visitors are allowed if you plan to meet colleagues',
        ] },
      ] },
      { title: 'Check documents and flexibility', blocks: [
        { p: 'If your employer needs a receipt or invoice, confirm what the host can provide before booking. Read the cancellation policy against the likelihood of your meeting dates changing.' },
      ] },
    ],
    faqs: [
      { q: 'Are the listings below verified for business facilities?', a: 'No. They are overnight listings returned for Dodoma. Confirm Wi-Fi, a desk and other facilities with the host.' },
    ],
  },
  {
    slug: 'party-venues-dar-es-salaam',
    title: 'House parties in Dar es Salaam: what to agree before booking',
    description: 'Compare guest limits, event permission, music rules and costs when choosing a celebration venue.',
    category: 'Celebrations', date: '2026-11-07', updated: '2026-12-10', region: 'Dar es Salaam', stayCategory: 'PARTY',
    intro: 'A house can sleep four people and still be unsuitable for a birthday with fifteen visitors. Before you choose a place in Dar, tell the host how many people will attend, whether anyone will sleep over and when the music will stop. Get those details agreed before paying for the stay.',
    takeaways: [
      'Share your event type, guest count and hours with the host before booking.',
      'Get the guest limit, music rules and finishing time in writing.',
      'Ask what the price covers: furniture, cleaning, parking, kitchen.',
      'Confirm deposit, damage and cancellation terms.',
    ],
    sections: [
      {
        "title": "Two guest counts, two different questions",
        "blocks": [
          {
            "p": "The guest count on an accommodation card describes the overnight stay. It does not tell you how many people may attend an event. Ask for both limits, even if the listing appears in the party category."
          },
          {
            "table": {
              "head": [
                "Your plan",
                "What to confirm"
              ],
              "rows": [
                [
                  "Dinner with visitors",
                  "How many people can attend, including anyone not sleeping over?"
                ],
                [
                  "Birthday with music",
                  "Are speakers or a DJ permitted, and what is the agreed finish time?"
                ],
                [
                  "Guests staying afterwards",
                  "How many people may sleep there, and how many beds are provided?"
                ]
              ]
            }
          },
          {
            "p": "[Browse party venues in Dar es Salaam](/places-to-stay/dar-es-salaam/party-venues), then confirm the rules for the particular property. A category label is a starting point, not a complete event agreement."
          }
        ]
      },
      {
        "title": "A message you can send to the host",
        "blocks": [
          {
            "tip": "“Hello, I am planning a birthday on [date] from [start] to [finish]. There will be [number] people at the event and [number] staying overnight. We would like [music/catering/decorations]. Is this allowed? Please send the full charge, deposit and rules for this plan.”",
            "title": "Replace the brackets with your details"
          },
          {
            "p": "Keep the reply with your booking details. If the host only confirms the overnight stay, ask again about the event before paying."
          }
        ]
      },

      { title: 'Confirm permission and capacity', blocks: [
        { checklist: [
          'Event type, date and hours agreed with the host',
          'Maximum number of guests, including those not staying overnight',
          'Music and amplified sound — allowed, and until what time?',
          'Decorations, outside caterers, DJs and photographers allowed?',
        ] },
      ] },
      { title: 'Check what the price covers', blocks: [
        { table: { head: ['Ask about', 'Why it matters'], rows: [
          ['Tables, chairs, tents', 'Hiring them separately adds cost and logistics'],
          ['Kitchen and outdoor areas', 'Caterers need space, water and power'],
          ['Cleaning after the event', 'May be included, extra, or your responsibility'],
          ['Parking', 'Guests arriving by car need somewhere to go'],
          ['Deposit and damage terms', 'Know what you could be charged for'],
        ] } },
        { p: 'If guests will sleep at the property, confirm sleeping capacity separately from the event capacity.' },
      ] },
      { title: 'Plan the day for your guests', blocks: [
        { p: 'Share a map pin and directions with guests, and check toilets, lighting and accessibility. Ask about staff presence and controlled entry rather than relying on general claims that a venue is safe.' },
        { tip: 'Do a short visit before the day if you can. Walk the space with your caterer or decorator so there are no surprises.', title: 'Visit first' },
      ] },
    ],
    faqs: [
      { q: 'Is the displayed rate a full event quote?', a: 'Not always. The displayed rate may be for the space only. Ask the host for a complete quote for your event.' },
    ],
  },
  {
    slug: 'photoshoot-locations-dar-es-salaam',
    title: 'Photoshoot locations in Dar es Salaam: how to book a space',
    description: 'Find a home, studio or outdoor space for a shoot — and agree light, time, crew size and usage rights with the host.',
    category: 'Photoshoots', date: '2026-11-07', updated: '2026-12-10', region: 'Dar es Salaam', stayCategory: 'PHOTOSHOOT',
    intro: 'A living room in the listing photos may be right for your shoot, but you still need to know whether the light, access and booking hours work. Tell the host what you are photographing and how many people are coming. Ask about the exact rooms you need, not just permission to enter the property.',
    takeaways: [
      'Ask for photos of the exact rooms you plan to use, at the time of day you will shoot.',
      'Agree crew size, equipment and hours before booking.',
      'Confirm power sockets and whether a generator is allowed.',
      'If the images are commercial, agree that in the chat.',
    ],
    sections: [
      {
        "title": "Count setup and packing time as part of the booking",
        "blocks": [
          {
            "p": "For a two-hour shoot, you may need access earlier to unload, change clothes and set up lights. Send an arrival time and a time when everyone and all equipment will be out. Ask what happens if you run late."
          },
          {
            "table": {
              "head": [
                "Send to the host",
                "Confirm in the reply"
              ],
              "rows": [
                [
                  "Rooms or garden areas you want to use",
                  "Those specific areas are included and available"
                ],
                [
                  "Crew, models and clients combined",
                  "The full headcount is permitted"
                ],
                [
                  "Lights, stands and other equipment",
                  "Power, floor protection and any restrictions"
                ],
                [
                  "Arrival and departure times",
                  "The complete charge, including setup and overtime"
                ]
              ]
            }
          }
        ]
      },
      {
        "title": "Check that the photos match the space today",
        "blocks": [
          {
            "p": "Ask for a recent photo of the room and its furniture. For a daylight shoot, ask for one taken near your planned shooting time. A listing photo is useful for finding an option; it is not a lighting test."
          },
          {
            "p": "[Browse photoshoot locations in Dar](/places-to-stay/dar-es-salaam/photoshoot-locations). If you need to film sound, ask separately about nearby traffic, other occupants and any music or building work during your slot."
          }
        ]
      },

      { title: 'Scout the light before you book', blocks: [
        { p: 'Ask the host which rooms get morning or afternoon light, and request recent phone photos at your planned shoot time. Large windows, plain walls and outdoor greenery are worth asking about specifically.' },
      ] },
      { title: 'Agree the practical details', blocks: [
        { checklist: [
          'Start and finish times, including setup and pack-down',
          'Number of people on set (crew, models, clients)',
          'Equipment: lights, stands, backdrops, smoke or confetti',
          'Power: number of sockets, and backup power if any',
          'Moving furniture — allowed, and must it be put back?',
          'Changing room and bathroom access',
        ] },
      ] },
      { title: 'Usage and respect for the space', blocks: [
        { p: 'If the images will be used commercially — advertising, a brand campaign, a film — tell the host up front and agree it in the chat. Ask whether the address or exterior may be shown.' },
        { warn: 'Protect floors and furniture from equipment and props. Damage terms usually apply to shoots just as they do to stays.', title: 'Protect the space' },
      ] },
    ],
    faqs: [
      { q: 'Can I book a space for a few hours only?', a: 'Booking terms vary by listing. Check the listing and ask the host whether a shorter booking is possible.' },
    ],
  },
  {
    "slug": "meeting-spaces-dar-es-salaam",
    "title": "Booking a meeting space in Dar: seats, power and the full quote",
    "description": "Plan a team meeting or workshop with the right seating, internet, presentation equipment and access arrangements.",
    "category": "Meetings",
    "date": "2026-11-07",
    "region": "Dar es Salaam",
    "stayCategory": "MEETING",
    "intro": "“Seats twenty” could mean twenty chairs in rows, with nowhere to put a laptop. Start with what people will do in the room: discuss, write, watch a presentation or join a video call. Then ask the host to confirm a layout and quote for that plan.",
    "takeaways": [
      "Give the attendee count and seating layout together.",
      "Include setup and packing time in the booking hours.",
      "Confirm the equipment and connections you will actually use.",
      "Separate room hire from refreshments, equipment and overtime."
    ],
    "sections": [
      {
        "title": "Describe the meeting before asking the price",
        "blocks": [
          {
            "p": "Send the date, attendee count and working hours. Explain whether you need tables for everyone, space for group work or a single discussion table. Ask for a photo of the proposed setup rather than relying on a maximum-capacity number."
          },
          {
            "table": {
              "head": [
                "Your activity",
                "Detail to confirm"
              ],
              "rows": [
                [
                  "Training with laptops",
                  "Tables, sockets and room to move between seats"
                ],
                [
                  "Presentation",
                  "A visible screen, working connection and the right cable"
                ],
                [
                  "Video meeting",
                  "Wi-Fi in the room, audio and a quiet enough environment"
                ],
                [
                  "Group work",
                  "Separate work areas and permission to move furniture"
                ]
              ]
            }
          },
          {
            "p": "Check entrances, steps, bathrooms and the route from parking for anyone who needs easier access."
          }
        ]
      },
      {
        "title": "Check equipment before people arrive",
        "blocks": [
          {
            "p": "Name the laptop connection you will bring and ask who provides the adapter. If a screen or projector is essential, arrange a test or request confirmation of the exact equipment. “Available” does not always mean included in room hire."
          },
          {
            "p": "Ask what remains powered during an outage: lights, sockets, internet equipment and air conditioning may have different backup arrangements. For online sessions, have a fallback plan appropriate to your meeting."
          }
        ]
      },
      {
        "title": "Compare the complete hire period",
        "blocks": [
          {
            "table": {
              "head": [
                "Part of the booking",
                "Question"
              ],
              "rows": [
                [
                  "Setup",
                  "When can the organiser and suppliers enter?"
                ],
                [
                  "Refreshments",
                  "Are water, tea, meals or outside catering included or allowed?"
                ],
                [
                  "Equipment",
                  "Which items are included and which are hired separately?"
                ],
                [
                  "Overtime",
                  "What happens if the meeting or packing runs late?"
                ],
                [
                  "Documents",
                  "What receipt or invoice can be issued?"
                ]
              ]
            }
          },
          {
            "p": "Confirm the total for your hours and headcount before paying. Keep the room layout, included equipment and cancellation terms with the booking."
          }
        ]
      },
      {
        "title": "Send one brief to every venue",
        "blocks": [
          {
            "title": "Copy and adapt",
            "tip": "“We need a room on [date] for [people], seated [layout]. The meeting runs [hours], with setup from [time]. We need [screen/Wi-Fi/other equipment] and [refreshments]. Please confirm the full charge, access arrangements and cancellation terms.”"
          },
          {
            "p": "[Browse Dar spaces](/places-to-stay/dar-es-salaam) and check the facilities on each listing. If the gathering includes music or a celebration, ask about those rules separately."
          }
        ]
      }
    ],
    "faqs": [
      {
        "q": "Is a meeting-category listing equipped for presentations?",
        "a": "Check the individual listing and ask for the equipment you need. Category membership does not confirm a projector, screen or reliable video-call setup."
      },
      {
        "q": "Can I bring outside food?",
        "a": "Ask the host about outside catering, kitchen access, serving areas and cleaning before arranging a supplier."
      }
    ],
    "updated": "2026-12-10"
  },
  {
    "slug": "safari-stays-arusha",
    "title": "Where to stay in Arusha before a safari: plan the handover",
    "description": "Coordinate your Arusha stay with airport arrival, safari pickup, luggage storage and your return night.",
    "category": "Safari",
    "date": "2026-11-07",
    "region": "Arusha",
    "stayCategory": "SAFARI",
    "intro": "Your first safari morning starts at the accommodation, not at the park gate. Before choosing a room in Arusha, ask your operator for the pickup time and place. Then book somewhere that can handle your arrival, early departure and any bags you need to leave behind.",
    "takeaways": [
      "Confirm the pickup pin with your operator before booking.",
      "Tell the host about late arrival or an early departure.",
      "Agree luggage storage and collection separately from the room.",
      "Keep the return night flexible enough for your itinerary."
    ],
    "sections": [
      {
        "title": "Match the room to the pickup plan",
        "blocks": [
          {
            "p": "Send the accommodation pin to your operator and ask whether pickup is included there. If the meeting point is elsewhere, work out how you will reach it with your bags at the required time. Do not assume every Arusha address is within the operator’s pickup area."
          },
          {
            "p": "For an airport arrival, confirm which airport is on your itinerary and who is arranging the transfer. Send the host your expected arrival time and ask how check-in works if you are delayed."
          }
        ]
      },
      {
        "title": "Make the early start practical",
        "blocks": [
          {
            "checklist": [
              "Gate access and the person to contact before reception opens",
              "Breakfast timing, or whether food can be arranged in advance",
              "Hot water and any timing restrictions",
              "A place to settle room charges before departure",
              "Transport to the meeting point if pickup is not at the stay"
            ]
          },
          {
            "p": "Ask these questions before arrival. A message sent after a late flight may leave little time for the host to arrange breakfast or transport."
          }
        ]
      },
      {
        "title": "Agree the luggage handover",
        "blocks": [
          {
            "p": "If you are leaving a suitcase, ask whether storage is available while you are away, where it is kept, who can access it and when you can collect it. Confirm any charge and whether collection is possible if your return is late."
          },
          {
            "title": "Keep the arrangements together",
            "tip": "Save the host contact, pickup pin and luggage agreement where you can access them during the trip. Ask the operator what luggage you should take on safari."
          }
        ]
      },
      {
        "title": "Plan the night you return",
        "blocks": [
          {
            "p": "Ask your operator for the expected return window before arranging a fixed check-in or onward journey. If you want the same accommodation afterwards, check availability for that night rather than assuming it can be extended on arrival."
          },
          {
            "p": "[Compare Arusha stays](/places-to-stay/arusha). The accommodation category alone does not include park entry, transport or game drives; check any package inclusions explicitly with the provider."
          }
        ]
      }
    ],
    "faqs": [
      {
        "q": "Does the stay include a safari?",
        "a": "Treat the booking as accommodation unless the provider gives a clear package description and price. Confirm transport, activities and fees separately."
      },
      {
        "q": "Can I leave bags without booking another night?",
        "a": "Ask the property. Storage arrangements, charges and collection hours can differ from room-booking terms."
      }
    ],
    "updated": "2026-12-10"
  },
];

export function getPostBySlug(slug: string) { return blogPosts.find(post => post.slug === slug); }
export function guideSearchHref(post: StayGuide) {
  return `/search?${new URLSearchParams({ region: post.region, category: post.stayCategory })}`;
}

const blockText = (b: Block): string =>
  'p' in b ? b.p : 'list' in b ? b.list.join(' ') : 'checklist' in b ? b.checklist.join(' ')
  : 'tip' in b ? b.tip : 'warn' in b ? b.warn : b.table.rows.flat().join(' ');

export function readingMinutes(post: StayGuide): number {
  const text = [post.intro, ...post.sections.flatMap(s => s.blocks.map(blockText)), ...post.faqs.map(f => f.a)].join(' ');
  return Math.max(2, Math.round(text.split(/\s+/).length / 200));
}

// Editorial guides link to stable destination pages; dated searches remain separate.
export function guideLandingHref(post: StayGuide): string {
  const regions: Record<string, string> = { 'Dar es Salaam': 'dar-es-salaam', Dodoma: 'dodoma', Arusha: 'arusha' };
  const region = regions[post.region];
  // Region pages also work when there is too little inventory for a category page.
  return region ? `/places-to-stay/${region}` : '/places-to-stay';
}
