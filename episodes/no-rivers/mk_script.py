"""Source of script.json: id | scene | text (one spoken sentence per line)."""
import json,os
T='''
h1|hook|This country is bigger than Mexico, and not one river runs through it.
h2|hook|More than thirty-five million people call it home.
h3|hook|So what comes out of their taps?
h4|hook|And it isn't alone. Nineteen countries on Earth have no permanent river.
h5|hook|One of them keeps a lake of drinking water under the sand.
h6|hook|One built a river you could drive a truck through.
h7|hook|One drank from the belly of a cargo ship.
h8|hook|And one more country had fifty rivers not long ago. We'll get to what happened there.
r1|rule|One quick rule first. A dry riverbed that floods a few days a year doesn't count.
r2|rule|To make it a river, the water has to flow all year.
a1|arabia|Seven countries fill the Arabian Peninsula, and all seven are on the list.
a2|arabia|From space, that looks wrong. You can see the valleys branching like veins.
a3|arabia|They're called wadis, and almost all year long, they're bone dry.
s1|saudi|Saudi Arabia is the giant of the group, and it drinks the sea.
s2|saudi|Huge plants on the coast pull the salt out of seawater.
s3|saudi|Then pumps push that water uphill, all the way to Riyadh, about six hundred meters above the beach.
s4|saudi|The pipes add up to more than fourteen thousand kilometers. That's over twice the length of the Nile.
s5|saudi|But the kingdom had another source, and it burned through it on something strange.
s6|saudi|Deep below the sand sat ancient water, trapped there for thousands of years.
s7|saudi|In the nineteen eighties, farmers pumped it up to grow wheat. In the middle of the desert.
s8|saudi|It worked so well that Saudi Arabia became one of the top wheat exporters in the world.
s9|saudi|Then the wells began to fail. In two thousand eight, the government started shutting the whole thing down.
k1|kuwait|Next door, Kuwait had an even stranger plan. It imported a river, by boat.
k2|kuwait|Wooden ships sailed to the Shatt al-Arab in Iraq, and came home full of river water.
k3|kuwait|About eighty thousand gallons a day, for an entire city.
k4|kuwait|And when a storm kept the ships in port, water sellers could name their price.
k5|kuwait|That only ended in the nineteen fifties, when Kuwait learned to drink the sea too.
b1|bahrain|Bahrain didn't need ships. Its fresh water came from the bottom of the sea.
b2|bahrain|Springs pushed up through the seabed, right underneath the salt water.
b3|bahrain|Pearl divers swam down with goatskin bags, filled them underwater, and came up with a drink.
b4|bahrain|Many people say that's where the name comes from. Bahrain means two seas.
b5|bahrain|Today the ground has been pumped so hard that salt is creeping in.
q1|qatar|Qatar gets nearly all its water from desalination plants. So what if they stop?
q2|qatar|Its answer is some of the largest water tanks ever built. They hold enough for seven days.
u1|uae|The Emirates wanted three months. That's the hidden lake.
u2|uae|They cleaned seawater, piped it a hundred and sixty kilometers into the Liwa dunes, and pumped it underground.
u3|uae|Filling it took more than two years.
u4|uae|In an emergency, it can supply a million people for ninety days.
o1|oman|Oman solved this long before electricity.
o2|oman|A falaj is a tunnel with a slope so gentle that water walks out of the mountain by itself.
o3|oman|No pumps. No engines. The idea is around fifteen hundred years old, and about three thousand of them still work.
o4|oman|Villages share the water by the clock. Your turn might be half an hour a week.
y1|yemen|And then there's Yemen, where time is running out.
y2|yemen|Yemen once built the great dam of Marib, a wonder of the ancient world that fed a kingdom.
y3|yemen|Now its capital, Sana'a, drinks from wells that keep getting deeper.
y4|yemen|For years, experts have warned that it could be the first capital city to run dry.
y5|yemen|And much of the country's water goes to a single plant. Khat, a leaf that people chew.
d1|djibouti|That's seven. Cross the water to Africa, and Djibouti's river turns out to be a pipe.
d2|djibouti|It starts in another country. The water is pumped out of the ground in Ethiopia.
d3|djibouti|The deal promised a hundred thousand cubic meters a day. For years, only about a fifth of that arrived.
l1|libya|But the strangest river in Africa was made by people. And it's in Libya.
l2|libya|In nineteen fifty-three, crews searching for oil in the Sahara hit something else.
l3|libya|Water. A gigantic amount of it, locked inside the rock.
l4|libya|It fell as rain thousands of years ago, back when the Sahara was green.
l5|libya|So Libya buried a network of pipes four meters wide. That's the river you could drive a truck through.
l6|libya|It carries water from the deep desert to the cities on the coast, and it's the largest irrigation project on Earth.
l7|libya|There's just one problem. Rain refills a real river. Almost nothing refills this one.
m1|malta|Nine down. The next three are hiding in Europe.
m2|malta|Malta gets rain every winter. So where does it go?
m3|malta|Straight down. The islands are limestone, full of cracks, and the rain sinks before it can become a river.
m4|malta|So most of Malta's tap water has to come from the sea.
c1|monaco|Monaco's reason is simpler. There's no room.
c2|monaco|The entire country is two square kilometers, and most of its water arrives from France.
v1|vatican|And the smallest country on Earth has a hundred fountains, and not a drop of its own.
v2|vatican|The Vatican's water comes from Italy. In two thousand seventeen, a drought hit Rome.
v3|vatican|Every fountain was switched off. Nobody there could remember that ever happening before.
i1|islands|Twelve down. The last seven are surrounded by water, and that's exactly the problem.
i2|islands|On a flat coral island, rain sinks into the sand and floats on top of the salt water below.
i3|islands|It makes a thin, hidden layer, shaped like a lens.
i4|islands|Take a little, and you can drink it. Take too much, and the ocean comes up instead.
x1|maldives|The Maldives is made of nearly twelve hundred islands like that.
x2|maldives|In December two thousand fourteen, a fire broke out at the only water plant in the capital.
x3|maldives|Over a hundred thousand people lost their tap water, in the middle of an ocean.
x4|maldives|People fought over bottles in the shops, while India, Sri Lanka and China rushed in water by air and by sea.
z1|bahamas|The Bahamas had a slower version of the same problem.
z2|bahamas|For decades, more than half of the capital's water came from another island, by barge.
z3|bahamas|Rough seas meant no delivery.
n1|nauru|And Nauru is the country that drank from a cargo ship.
n2|nauru|Ships came to this tiny island to collect phosphate. They couldn't sail there empty, so they filled up with fresh water as ballast.
n3|nauru|Nauru drank the ballast.
n4|nauru|But that same mining turned most of the island into a wasteland. And when the phosphate faded, so did the ships.
t1|tuvalu|In Tuvalu, the river is the sky. Roofs catch the rain, and tanks store it.
t2|tuvalu|In two thousand eleven, the rain stopped for about six months.
t3|tuvalu|Families were cut to two buckets a day. Not per person. Per household.
w1|marshall|The Marshall Islands found a cleverer roof. The capital collects the rain that falls on its airport runway.
w2|marshall|Planes land on the water supply.
g1|kiribati|Kiribati drinks from those thin lenses under the coral, where one big wave can turn a well salty.
g2|tonga|And Tonga, built mostly on raised coral rock, makes nineteen.
e1|comoros|So that's the full list. But some lists add one more name.
e2|comoros|The Comoros, between Africa and Madagascar. It isn't riverless. The truth is worse.
e3|comoros|One of its islands, Anjouan, had about fifty rivers that flowed all year.
e4|comoros|Then people cut down the forest that held the rain.
e5|comoros|In a few decades, forty of those fifty rivers dried up.
e6|end|Sand, stone and size kept rivers out of nineteen countries. Here, people did it.
e7|end|They're planting the trees back now. More than a million so far.
e8|end|Nineteen countries learned to survive without a river. The Comoros is trying not to become number twenty.
e9|end|And if a country with no rivers sounds strange, wait until you meet the one with a navy and no sea.
'''
S=[dict(zip(('id','scene','text'),l.split('|'))) for l in T.strip().splitlines()]
json.dump(S,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'script.json'),'w'),indent=0)
print(len(S),sum(len(s['text'].split()) for s in S))
