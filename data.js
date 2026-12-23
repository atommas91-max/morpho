// Morpho data (B1-B2 everyday English).
// MORPHS[text] = [type, meaning, posLabel]   type: P prefix, R root, S suffix
//   roots: posLabel = the root's part of speech.  suffixes: posLabel = what the suffix turns the word into.
// A combination is accepted only if it is listed in WORDS_RAW. Part of speech is shown, never used to block.
const MORPHS = {
  // prefixes
  un:['P','not'], re:['P','again'], dis:['P','not / opposite'], mis:['P','wrongly'],
  over:['P','too much'], under:['P','too little'], im:['P','not'], in:['P','not'], pre:['P','before'],
  // suffixes
  er:['S','a person who','→ noun'], or:['S','a person who','→ noun'], ful:['S','full of','→ adj'],
  less:['S','without','→ adj'], ness:['S','state of','→ noun'], ment:['S','result of','→ noun'],
  ly:['S','in a … way','→ adv'], able:['S','can be done','→ adj'], ion:['S','act of','→ noun'],
  ive:['S','tending to','→ adj'], y:['S','having','→ adj / noun'], ship:['S','state of','→ noun'],
  hood:['S','time of','→ noun'], ish:['S','like','→ adj'], ed:['S','(finished)','→ adj'],
  // roots (word + its part of speech)
  work:['R','','verb'], help:['R','','verb'], care:['R','','verb'], play:['R','','verb'], teach:['R','','verb'],
  read:['R','','verb'], kind:['R','','adj'], fair:['R','','adj'], agree:['R','','verb'], hope:['R','','verb'],
  cover:['R','','verb'], use:['R','','verb'], friend:['R','','noun'], lead:['R','','verb'], own:['R','','verb'],
  child:['R','','noun'], self:['R','','noun'], fool:['R','','noun'], harm:['R','','noun'], color:['R','','noun'],
  power:['R','','noun'], health:['R','','noun'], thank:['R','','verb'], sleep:['R','','verb'], pay:['R','','verb'],
  employ:['R','','verb'], act:['R','','verb'], direct:['R','','verb'], collect:['R','','verb'], connect:['R','','verb'],
  protect:['R','','verb'], true:['R','','adj'], safe:['R','','adj'], polite:['R','','adj'], patient:['R','','adj'],
  honest:['R','','adj'], correct:['R','','adj'], complete:['R','','adj · verb'], formal:['R','','adj'], invent:['R','','verb'],
  select:['R','','verb'], attract:['R','','verb'], express:['R','','verb'], predict:['R','','verb'], respect:['R','','verb'],
  accept:['R','','verb'], comfort:['R','','noun'], enjoy:['R','','verb'], break:['R','','verb'], fashion:['R','','noun'],
  like:['R','','verb'], luck:['R','','noun'], clear:['R','','adj'], lock:['R','','verb'], spell:['R','','verb'],
  judge:['R','','verb'], treat:['R','','verb'], match:['R','','verb · noun'], take:['R','','verb'], tell:['R','','verb'],
  write:['R','','verb'], build:['R','','verb'], start:['R','','verb'], open:['R','','verb'], fill:['R','','verb'],
  turn:['R','','verb'], do:['R','','verb'], load:['R','','verb'], cook:['R','','verb'], eat:['R','','verb'],
  heat:['R','','noun'], wear:['R','','verb'], view:['R','','noun'], pack:['R','','verb'], fold:['R','','verb'],
  tie:['R','','verb'], dress:['R','','verb'], trust:['R','','verb'], arm:['R','','noun'], appear:['R','','verb'],
  obey:['R','','verb'], order:['R','','noun'], place:['R','','noun'], visit:['R','','verb'], joy:['R','','noun'],
  law:['R','','noun'], mind:['R','','noun'], success:['R','','noun'], rest:['R','','noun'], home:['R','','noun'],
  cheer:['R','','noun'], doubt:['R','','noun'], fear:['R','','noun'], pain:['R','','noun'], peace:['R','','noun'],
  fruit:['R','','noun'], stress:['R','','noun'], wonder:['R','','noun'], hand:['R','','noun'],
  // roots whose spelling changes when a suffix is added
  reason:['R','','noun'], happy:['R','','adj'], easy:['R','','adj'], angry:['R','','adj'], noise:['R','','noun'], taste:['R','','noun'],
  love:['R','','verb'], manage:['R','','verb'], notice:['R','','verb'], drive:['R','','verb']
};

// "parts|pos|simple meaning"  (parts are joined with the spelling rules; pos = n, v, adj or adv)
const WORDS_RAW = `
work-er|n|a person who works
work-able|adj|possible to do; practical
un-work-able|adj|not practical; cannot be done
re-work|v|to change something to make it better
over-work|v|to work too much
help-er|n|a person who helps
help-ful|adj|giving help; useful
help-less|adj|not able to help yourself
un-help-ful|adj|not useful
help-ful-ly|adv|in a useful way
help-less-ly|adv|in a way that shows you cannot act
help-ful-ness|n|the quality of being useful
help-less-ness|n|the feeling of having no power
care-ful|adj|paying attention to avoid mistakes
care-less|adj|not paying attention
care-ful-ly|adv|with attention and care
care-less-ly|adv|without attention
care-less-ness|n|a lack of attention
play-er|n|a person who plays a game
play-ful|adj|full of fun
play-ful-ly|adv|in a fun way
play-ful-ness|n|being full of fun
re-play|v|to play again
teach-er|n|a person who teaches
teach-able|adj|able to learn
un-teach-able|adj|not able to learn
read-er|n|a person who reads
read-able|adj|easy to read
un-read-able|adj|too hard to read
re-read|v|to read again
mis-read|v|to read in the wrong way
kind-ness|n|being nice to others
un-kind|adj|not nice
kind-ly|adv|in a nice way
un-kind-ly|adv|in a way that is not nice
un-kind-ness|n|not being nice to others
un-fair|adj|not equal or just
fair-ness|n|treating people equally
un-fair-ness|n|not treating people equally
fair-ly|adv|in an equal way
un-fair-ly|adv|in a way that is not equal
agree-ment|n|a deal between people
dis-agree|v|to have a different opinion
dis-agree-ment|n|a difference of opinion
agree-able|adj|pleasant; ready to say yes
dis-agree-able|adj|not pleasant
hope-ful|adj|feeling that good things will happen
hope-less|adj|having no hope
hope-ful-ly|adv|in a way that expects good things
hope-less-ly|adv|without any hope
hope-less-ness|n|the feeling of having no hope
un-cover|v|to take the cover off
re-cover|v|to get better after being sick
dis-cover|v|to find something for the first time
dis-cover-y|n|something found for the first time
re-cover-y|n|getting better after an illness
re-use|v|to use again
mis-use|v|to use in the wrong way
over-use|v|to use too much
use-ful|adj|good for doing something
use-less|adj|not good for anything
use-ful-ness|n|how helpful something is
use-ful-ly|adv|in a helpful way
use-less-ly|adv|in a way that does no good
friend-ly|adj|kind and nice
un-friend-ly|adj|not kind
friend-ship|n|a relationship between friends
friend-less|adj|having no friends
lead-er|n|a person who is in charge
lead-er-ship|n|the skill of guiding a group
mis-lead|v|to give someone a wrong idea
own-er|n|a person who has something
own-er-ship|n|the state of having something
dis-own|v|to say that you no longer accept someone
child-hood|n|the time when you are a child
child-ish|adj|acting like a young child
child-less|adj|having no children
self-ish|adj|caring only about yourself
un-self-ish|adj|caring about other people
self-less|adj|caring more about others than yourself
self-ish-ness|n|caring only about yourself
fool-ish|adj|silly; not wise
fool-ish-ly|adv|in a silly way
fool-ish-ness|n|silly behavior
harm-ful|adj|causing damage or pain
harm-less|adj|safe; not causing damage
harm-ful-ly|adv|in a way that causes damage
harm-less-ly|adv|without causing damage
color-ful|adj|having many bright colors
color-less|adj|without any color
dis-color|v|to change or lose color
color-ful-ly|adv|in a bright way
power-ful|adj|very strong
power-less|adj|without any strength
over-power|v|to defeat with greater strength
power-ful-ly|adv|with great strength
health-y|adj|not sick; good for the body
un-health-y|adj|not good for the body
thank-ful|adj|feeling grateful
thank-less|adj|not appreciated
thank-ful-ly|adv|luckily; with thanks
sleep-y|adj|ready to go to bed
sleep-less|adj|unable to sleep
sleep-er|n|a person who is sleeping
over-sleep|v|to sleep too long
sleep-less-ness|n|being unable to sleep
pay-ment|n|money that you give
re-pay|v|to give money back
over-pay|v|to pay too much
under-pay|v|to pay too little
pre-pay|v|to pay before you get something
pay-able|adj|that must be paid
pay-er|n|a person who pays
employ-er|n|a person or company that gives jobs
employ-ed|adj|having a paid job
employ-ment|n|having a job
un-employ-ed|adj|without a job
un-employ-ment|n|the state of having no job
employ-able|adj|having the skills for a job
act-or|n|a person in plays or films
act-ion|n|something that you do
act-ive|adj|busy; moving a lot
in-act-ive|adj|not busy; not moving
re-act|v|to respond to something
re-act-ion|n|a response
re-act-ive|adj|responding to events
act-ive-ly|adv|in a busy way
over-act|v|to act in an exaggerated way
in-act-ion|n|doing nothing
direct-or|n|a person who leads a film or company
direct-ion|n|the way to go
in-direct|adj|not straight
direct-ly|adv|straight; without delay
in-direct-ly|adv|not in a straight way
re-direct|v|to send somewhere else
mis-direct|v|to send the wrong way
collect-or|n|a person who collects things
collect-ion|n|a group of things you keep
collect-ive|adj|done by a group together
connect-ion|n|a link between things
connect-ed|adj|joined together
re-connect|v|to join again
dis-connect|v|to separate
dis-connect-ed|adj|cut off from something
dis-connect-ion|n|a break in a link
un-connect-ed|adj|not joined or related
connect-or|n|a thing that joins parts
protect-ion|n|keeping safe
protect-ive|adj|keeping someone safe
protect-or|n|a person that keeps others safe
protect-ed|adj|kept safe from harm
un-protect-ed|adj|not safe
over-protect|v|to keep someone too safe
over-protect-ive|adj|keeping someone too safe
un-true|adj|not correct
un-safe|adj|dangerous
safe-ly|adv|without danger
im-polite|adj|rude
polite-ly|adv|in a polite way
im-polite-ly|adv|in a rude way
polite-ness|n|good manners
im-polite-ness|n|bad manners
im-patient|adj|not willing to wait
patient-ly|adv|in a calm, waiting way
im-patient-ly|adv|in a way that cannot wait
dis-honest|adj|not telling the truth
honest-ly|adv|truthfully
dis-honest-ly|adv|in a way that is not truthful
honest-y|n|telling the truth
dis-honest-y|n|not telling the truth
in-correct|adj|wrong
correct-ly|adv|in the right way
in-correct-ly|adv|in the wrong way
correct-ion|n|a change that fixes a mistake
correct-ive|adj|meant to fix a problem
correct-ness|n|being right
complete-ion|n|the act of finishing something
in-complete|adj|not finished
complete-ly|adv|totally
in-complete-ly|adv|not totally
complete-ness|n|being whole
in-complete-ness|n|not being whole
in-formal|adj|relaxed; not official
formal-ly|adv|in a serious, official way
in-formal-ly|adv|in a relaxed way
invent-ion|n|a new thing that someone made
invent-ive|adj|good at making new things
invent-or|n|a person who makes new things
re-invent|v|to make something new again
invent-ive-ness|n|being good at new ideas
select-ion|n|a choice
select-ive|adj|careful about choosing
select-or|n|a person or tool that chooses
select-ive-ly|adv|by choosing carefully
attract-ion|n|something that interests people
attract-ive|adj|good-looking
un-attract-ive|adj|not good-looking
attract-ive-ly|adv|in a good-looking way
attract-ive-ness|n|being good-looking
express-ion|n|a look on someone's face
express-ive|adj|showing feelings clearly
express-ive-ly|adv|in a way that shows feelings
express-ion-less|adj|showing no feeling on the face
predict-ion|n|a guess about the future
predict-able|adj|easy to guess
un-predict-able|adj|not easy to guess
predict-ive|adj|about guessing the future
respect-ful|adj|showing honor to others
respect-able|adj|good and proper
dis-respect|n|a lack of honor
dis-respect-ful|adj|rude
respect-ful-ly|adv|in a polite way
dis-respect-ful-ly|adv|in a rude way
accept-able|adj|good enough
un-accept-able|adj|not good enough
comfort-able|adj|feeling relaxed
un-comfort-able|adj|not relaxed
dis-comfort|n|a feeling of pain or worry
enjoy-able|adj|giving pleasure
enjoy-ment|n|pleasure
break-able|adj|easy to break
un-break-able|adj|too strong to break
break-er|n|a thing that breaks
fashion-able|adj|popular now
un-fashion-able|adj|not popular now
fashion-able-ly|adv|in a stylish way
like-ly|adj|probably true
un-like-ly|adj|probably not true
dis-like|v|to not like
like-ness|n|a picture or similarity
luck-y|adj|having good fortune
un-luck-y|adj|having bad fortune
un-clear|adj|not easy to understand
clear-ly|adv|in an easy-to-understand way
un-lock|v|to open with a key
lock-er|n|a small cupboard with a lock
lock-able|adj|can be locked
mis-spell|v|to spell in the wrong way
spell-er|n|a person who spells (a good speller)
mis-judge|v|to form a wrong opinion
judge-ment|n|an opinion
mis-treat|v|to be unkind to someone
treat-ment|n|medical care
treat-ed|adj|given care or medicine
un-treat-ed|adj|not given care
re-match|n|a second game between the same players
mis-match|n|things that do not go together
match-ed|adj|paired with something that fits
mis-match-ed|adj|not going well together
un-match-ed|adj|better than all others
mis-take|n|an error
re-take|v|to take again
over-take|v|to go past another car
under-take|v|to agree to do a job
re-tell|v|to tell again
tell-er|n|a person who works in a bank
re-write|v|to write again
over-write|v|to save over old work
re-build|v|to build again
build-er|n|a person who builds
re-start|v|to begin again
start-er|n|the first part of a meal
re-open|v|to open again
open-er|n|a tool for opening things
open-ed|adj|already opened; not new
un-open-ed|adj|not yet opened
open-ly|adv|honestly; in public
open-ness|n|being honest
re-fill|v|to fill again
fill-er|n|something used to fill a space
over-fill|v|to fill too much
re-turn|v|to go back
re-turn-able|adj|can be given back to a shop
over-turn|v|to turn upside down
un-do|v|to reverse something
re-do|v|to do again
over-do|v|to do too much
re-load|v|to load again
over-load|v|to give too much work
un-load|v|to take things off
load-er|n|a machine that loads
over-cook|v|to cook for too long
under-cook|v|to cook for too short a time
cook-er|n|a kitchen stove
over-eat|v|to eat too much
eat-er|n|a person who eats
over-heat|v|to become too hot
re-heat|v|to heat again
pre-heat|v|to heat before cooking
heat-er|n|a machine that warms a room
under-wear|n|clothes worn under other clothes
wear-er|n|a person who wears something
wear-able|adj|can be worn
un-wear-able|adj|too ugly or uncomfortable to wear
pre-view|n|a first look
re-view|v|to look at again
view-er|n|a person who watches
over-view|n|a short summary
un-pack|v|to take things out of a bag
re-pack|v|to pack again
pack-er|n|a person who packs
un-fold|v|to open out
fold-er|n|a paper cover for papers
re-fold|v|to fold again
un-tie|v|to loosen a knot
un-tie-ed|adj|loose; not tied
re-tie|v|to tie again
un-dress|v|to take off your clothes
dress-er|n|a bedroom cupboard
dress-ed|adj|wearing clothes
un-dress-ed|adj|not wearing clothes
dis-trust|v|to not believe
mis-trust|v|to feel unsure about someone
trust-ful|adj|ready to believe others
trust-ful-ly|adv|in a believing way
dis-arm|v|to take weapons away
arm-ed|adj|carrying a weapon
un-arm-ed|adj|not carrying a weapon
arm-ful|n|as much as you can carry
dis-appear|v|to go out of sight
re-appear|v|to come back into sight
dis-obey|v|to not follow the rules
dis-order|n|a mess
re-order|v|to order again
order-ly|adj|neat and tidy
mis-place|v|to lose something for a while
re-place|v|to put something new instead of the old
place-ment|n|putting in a position
dis-place|v|to force out of place
re-place-ment|n|something new in place of the old
visit-or|n|a person who comes to visit
re-visit|v|to visit again
joy-ful|adj|very happy
joy-less|adj|without happiness
joy-ful-ly|adv|in a happy way
law-ful|adj|allowed by the law
un-law-ful|adj|against the law
law-less|adj|without any laws
law-ful-ly|adv|in a legal way
un-law-ful-ly|adv|in an illegal way
re-mind|v|to help someone remember
mind-ful|adj|paying attention to now
mind-less|adj|done without thinking
re-mind-er|n|something that helps you remember
mind-ful-ness|n|paying attention to the present
success-ful|adj|reaching your aim
un-success-ful|adj|not reaching your aim
success-ful-ly|adv|in a way that works
un-success-ful-ly|adv|without a good result
rest-ful|adj|calm and relaxing
rest-less|adj|unable to relax
un-rest|n|trouble in a group of people
rest-less-ly|adv|without staying still
rest-less-ness|n|being unable to relax
home-less|adj|having no place to live
home-less-ness|n|having no place to live
home-ly|adj|simple and comfortable
cheer-ful|adj|happy
cheer-y|adj|bright and happy
cheer-ful-ly|adv|in a happy way
cheer-ful-ness|n|being happy
doubt-ful|adj|not sure
doubt-less|adj|certainly
doubt-ful-ly|adv|in an unsure way
fear-ful|adj|afraid
fear-less|adj|not afraid
fear-less-ly|adv|without fear
fear-ful-ly|adv|in a scared way
fear-less-ness|n|being brave
pain-ful|adj|hurting
pain-less|adj|not hurting
pain-ful-ly|adv|with pain
pain-less-ly|adv|without pain
peace-ful|adj|calm and quiet
peace-ful-ly|adv|in a calm way
peace-ful-ness|n|calm and quiet
fruit-ful|adj|producing good results
fruit-less|adj|without success
fruit-y|adj|tasting of fruit
stress-ful|adj|causing worry
stress-ed|adj|worried and tense
un-stress-ed|adj|(a syllable) said without stress
wonder-ful|adj|amazing
wonder-ful-ly|adv|in an amazing way
hand-ful|n|as much as one hand can hold
hand-y|adj|useful and easy to use
write-er|n|a person who writes books or articles
use-er|n|a person who uses a product
use-able|adj|can be used
like-able|adj|easy to like
love-able|adj|easy to love
love-er|n|a person who loves someone
love-less|adj|without any love
love-ly|adj|very nice to look at
drive-er|n|a person who controls a car
manage-able|adj|not too hard to deal with
un-manage-able|adj|too hard to deal with
manage-ment|n|the people who run a business
manage-er|n|a person who runs a team
notice-able|adj|easy to see
notice-able-ly|adv|in a way that is easy to see
notice-ed|adj|seen by people
un-notice-ed|adj|not seen by anyone
taste-y|adj|with a good flavor
taste-less|adj|with no flavor
taste-ful|adj|showing good style
taste-ful-ly|adv|in a stylish way
noise-y|adj|making a lot of sound
noise-less|adj|making no sound
noise-y-ly|adv|in a loud way
noise-less-ly|adv|without any sound
reason-able|adj|fair and sensible
un-reason-able|adj|not fair or sensible
reason-able-ly|adv|in a fair way
un-reason-able-ly|adv|in an unfair way
comfort-able-ly|adv|in a relaxed way
un-comfort-able-ly|adv|in an awkward way
accept-able-ly|adv|in a good enough way
un-accept-able-ly|adv|in a way that is not good enough
agree-able-ly|adv|in a pleasant way
enjoy-able-ly|adv|in a way that gives pleasure
happy-ly|adv|in a glad way
happy-ness|n|the feeling of being glad
un-happy|adj|sad
un-happy-ly|adv|in a sad way
un-happy-ness|n|the feeling of being sad
easy-ly|adv|without trouble
un-easy|adj|worried
un-easy-ly|adv|in a worried way
un-easy-ness|n|a feeling of worry
angry-ly|adv|in a way that shows you are upset
luck-y-ly|adv|by good fortune
un-luck-y-ly|adv|by bad fortune
health-y-ly|adv|in a way that is good for the body
un-health-y-ly|adv|in a way that is bad for the body
health-y-ness|n|the state of not being sick
`;

// ===== later rounds: each adds its own prefixes, suffixes, roots and words. A word belongs to the round of its newest part =====
// Round 2 · People & Emotions (B1+). The suffix -en is stored as en2 because en- is a prefix too; the game shows both as "en".
const ROUND_MORPHS = [null, {
  // prefixes
  en:['P','make; put into'], co:['P','together; with'], inter:['P','between'], non:['P','not'],
  // suffixes
  ing:['S','making you feel; showing','→ adj'], al:['S','related to','→ adj'], ous:['S','full of; having','→ adj'],
  ance:['S','the act or state of','→ noun'], en2:['S','make; become','→ verb'],
  // roots
  emotion:['R','','noun'], person:['R','','noun'], nerve:['R','','noun'], courage:['R','','noun'], envy:['R','','noun'],
  humor:['R','','noun'], adventure:['R','','noun'], rage:['R','','noun'], dear:['R','','adj'], interest:['R','','noun'],
  bore:['R','','verb'], amaze:['R','','verb'], embarrass:['R','','verb'], annoy:['R','','verb'], surprise:['R','','verb'],
  excite:['R','','verb'], confuse:['R','','verb'], worry:['R','','verb'], fright:['R','','noun'], sad:['R','','adj'],
  soft:['R','','adj'], weak:['R','','adj'], heart:['R','','noun'], face:['R','','noun'], verb:['R','','noun'],
  sense:['R','','noun'], guide:['R','','verb'], ignore:['R','','verb'], avoid:['R','','verb'], operate:['R','','verb'],
  author:['R','','noun'], stop:['R','','verb'], shy:['R','','adj'], calm:['R','','adj'], mood:['R','','noun'],
  relate:['R','','verb'], rely:['R','','verb'], danger:['R','','noun'], jealous:['R','','adj'], violent:['R','','adj']
}];
const ROUND_WORDS = [null, `
emotion-al|adj|showing or full of strong feelings
emotion-al-ly|adv|in a way that shows strong feelings
un-emotion-al|adj|not showing your feelings
person-al|adj|about or belonging to one person
person-al-ly|adv|in your own opinion; done by you yourself
im-person-al|adj|cold and not friendly
inter-person-al|adj|about the way people get on with each other
nerve-ous|adj|worried and a little afraid
nerve-ous-ly|adv|in a worried way
nerve-ous-ness|n|the feeling of being worried and afraid
courage-ous|adj|brave
courage-ous-ly|adv|in a brave way
en-courage|v|to give someone hope and confidence
en-courage-ment|n|words or help that give someone confidence
en-courage-ing|adj|giving you hope and confidence
dis-courage|v|to make someone lose confidence
dis-courage-ing|adj|making you lose hope
envy-ous|adj|wanting what someone else has
envy-ous-ly|adv|in a way that shows you want what others have
humor-ous|adj|funny
humor-less|adj|with no sense of fun
adventure-ous|adj|happy to try new and exciting things
adventure-er|n|a person who looks for new and exciting experiences
en-rage|v|to make someone very angry
en-rage-ed|adj|extremely angry
en-dear|v|to make people like you
en-dear-ing|adj|making people like you
interest-ing|adj|making you want to know more
interest-ed|adj|wanting to know more about something
interest-ing-ly|adv|in a way that makes you want to know more
un-interest-ing|adj|boring; not interesting
un-interest-ed|adj|not wanting to know more
bore-ing|adj|not interesting; dull
bore-ed|adj|tired because nothing is interesting
amaze-ing|adj|very surprising and good
amaze-ed|adj|very surprised
amaze-ment|n|a feeling of great surprise
amaze-ing-ly|adv|very; in a surprising way
embarrass-ing|adj|making you feel silly or ashamed
embarrass-ed|adj|feeling silly or ashamed in front of others
embarrass-ment|n|the feeling of being embarrassed
embarrass-ing-ly|adv|in a way that makes people feel silly
annoy-ing|adj|making you a little angry
annoy-ed|adj|a little angry
annoy-ance|n|the feeling of being a little angry
annoy-ing-ly|adv|in a way that makes people a little angry
surprise-ing|adj|not expected
surprise-ed|adj|feeling that something was not expected
surprise-ing-ly|adv|in an unexpected way
un-surprise-ing|adj|expected; not surprising
un-surprise-ing-ly|adv|as you would expect
excite-ing|adj|making you feel happy and full of energy
excite-ed|adj|very happy and full of energy
excite-ed-ly|adv|in an excited way
excite-ment|n|a happy feeling of great energy
un-excite-ing|adj|dull; not exciting
confuse-ing|adj|hard to understand
confuse-ed|adj|not able to understand or think clearly
confuse-ion|n|a state of not understanding
confuse-ing-ly|adv|in a way that is hard to understand
worry-ing|adj|making you feel worried
worry-ed|adj|unhappy because you think something bad may happen
worry-ing-ly|adv|in a way that makes you worry
fright-en2|v|to make someone afraid
fright-en2-ing|adj|making you afraid
fright-en2-ed|adj|afraid
fright-en2-ing-ly|adv|in a scary way
fright-ful|adj|very bad or shocking
sad-en2|v|to make someone feel sad
sad-en2-ed|adj|made to feel sad
sad-ness|n|the feeling of being unhappy
sad-ly|adv|in an unhappy way; unfortunately
soft-en2|v|to make or become softer
soft-ly|adv|gently or quietly
soft-ness|n|the quality of being soft
weak-en2|v|to make or become weaker
weak-ness|n|a lack of strength; a fault
weak-ly|adv|without strength
heart-less|adj|cruel; not kind
heart-less-ly|adv|in a cruel way
heart-y|adj|warm and friendly; large (a hearty meal)
heart-en2|v|to make someone feel more hopeful
heart-en2-ing|adj|giving you hope
dis-heart-en2|v|to make someone lose hope
dis-heart-en2-ing|adj|making you lose hope
dis-heart-en2-ed|adj|having lost hope
face-al|adj|of the face
face-less|adj|without a clear identity
verb-al|adj|using spoken words
verb-al-ly|adv|in spoken words
non-verb-al|adj|without words, using your face and body
sense-less|adj|without meaning or purpose
non-sense|n|silly words or ideas with no meaning
guide-ance|n|help and advice
guide-ed|adj|led by a guide
mis-guide-ed|adj|based on wrong ideas
ignore-ance|n|a lack of knowledge
avoid-ance|n|the act of staying away from something
avoid-able|adj|possible to avoid
un-avoid-able|adj|impossible to avoid
un-avoid-able-ly|adv|in a way that cannot be avoided
co-operate|v|to work together
co-operate-ion|n|the act of working together
co-operate-ive|adj|helpful and willing to work together
operate-or|n|a person who controls a machine
operate-ion|n|medical treatment in a hospital
co-author|n|a person who writes a book with someone else
non-stop|adj|without stopping
stop-able|adj|able to be stopped
un-stop-able|adj|impossible to stop
shy-ly|adv|in a nervous, quiet way
shy-ness|n|the feeling of being nervous with other people
calm-ly|adv|in a relaxed, quiet way
calm-ness|n|the state of being calm
mood-y|adj|often changing feelings; often unhappy
relate-ion|n|a connection between people or things
relate-ion-ship|n|the way two people feel and behave toward each other
relate-ed|adj|connected
un-relate-ed|adj|not connected
relate-ive|n|a member of your family
rely-able|adj|that you can trust
rely-able-ly|adv|in a way you can trust
un-rely-able|adj|that you cannot trust
rely-ance|n|the state of needing someone or something
danger-ous|adj|likely to hurt you
danger-ous-ly|adv|in a way that could hurt you
en-danger|v|to put someone or something at risk
en-danger-ed|adj|at risk of disappearing forever
jealous-y|n|the feeling of wanting what someone else has
jealous-ly|adv|in a jealous way
violent-ly|adv|with force that hurts
non-violent|adj|without fighting or force
co-work-er|n|a person you work with
inter-act|v|to talk and do things with other people
inter-act-ion|n|time spent talking or working with others
inter-act-ive|adj|involving talking or working together
inter-view|n|a meeting where someone asks you questions
inter-view-er|n|a person who asks the questions in an interview
en-trust|v|to give someone something important to look after
care-ing|adj|kind and helpful to others
un-care-ing|adj|not caring about other people
love-ing|adj|showing love
love-ing-ly|adv|with love
appear-ance|n|the way someone or something looks
dis-appear-ance|n|the act of going missing
accept-ance|n|the act of agreeing to or accepting something
joy-ous|adj|very happy
`];

// Round 3 · Sports, Leisure & Fashion (B2)
ROUND_MORPHS.push({
  // prefixes
  semi:['P','half; partly'], super:['P','more than usual; very big'], multi:['P','many'], out:['P','outside; better than'],
  // suffixes
  ic:['S','related to; like','→ adj'], ist:['S','a person who does','→ noun'], ism:['S','an activity, quality or belief','→ noun'],
  ation:['S','the act or result of','→ noun'], some:['S','causing; full of','→ adj'],
  // roots
  athlete:['R','','noun'], art:['R','','noun'], style:['R','','noun'], cycle:['R','','verb'], tour:['R','','noun'],
  guitar:['R','','noun'], piano:['R','','noun'], novel:['R','','noun'], poet:['R','','noun'], hero:['R','','noun'],
  relax:['R','','verb'], imagine:['R','','verb'], inspire:['R','','verb'], prepare:['R','','verb'], explore:['R','','verb'],
  profession:['R','','noun'], star:['R','','noun'], final:['R','','adj'], circle:['R','','noun'], task:['R','','noun'],
  door:['R','','noun'], run:['R','','verb'], perform:['R','','verb'], number:['R','','noun'], fit:['R','','adj'],
  sport:['R','','noun'], beauty:['R','','noun'], trend:['R','','noun'], charm:['R','','noun'], glamor:['R','','noun'],
  music:['R','','noun'], camp:['R','','verb'], dance:['R','','verb'], swim:['R','','verb'], win:['R','','verb'],
  awe:['R','','noun'], tire:['R','','verb'], trouble:['R','','noun'], whole:['R','','adj'], lone:['R','','adj'],
  model:['R','','noun'], game:['R','','noun'], champion:['R','','noun'], entertain:['R','','verb'], celebrate:['R','','verb'],
  travel:['R','','verb']
});
ROUND_WORDS.push(`
athlete-ic|adj|strong, fit and good at sports
athlete-ic-ism|n|strength and skill in sports
un-athlete-ic|adj|not good at sports
art-ist|n|a person who paints, draws or makes art
art-ist-ic|adj|good at art; about art
art-y|adj|interested in art and showing it
art-ful|adj|clever and skillful
style-ist|n|a person whose job is styling hair or clothes
style-ish|adj|fashionable and attractive
style-ish-ly|adv|in a fashionable way
cycle-ist|n|a person who rides a bicycle
cycle-ing|n|the sport of riding a bicycle
re-cycle|v|to make something new from used things
re-cycle-able|adj|able to be recycled
re-cycle-ing|n|the act of recycling things
tour-ist|n|a person who travels for fun
tour-ism|n|the business of holidays and travel
guitar-ist|n|a person who plays the guitar
piano-ist|n|a person who plays the piano
novel-ist|n|a person who writes novels
poet-ic|adj|beautiful in the way a poem is
hero-ic|adj|very brave
hero-ism|n|great bravery
un-hero-ic|adj|not brave or special
super-hero|n|a story character with special powers
relax-ation|n|rest and enjoyment
relax-ing|adj|making you feel calm
relax-ed|adj|calm and not worried
imagine-ation|n|the ability to make pictures and ideas in your mind
imagine-able|adj|possible to imagine
un-imagine-able|adj|impossible to imagine
inspire-ation|n|something that gives you new ideas
inspire-ing|adj|giving people ideas and energy
inspire-ed|adj|very good, as if from a sudden idea
un-inspire-ing|adj|dull; not exciting
prepare-ation|n|the act of getting ready
prepare-ed|adj|ready
prepare-ed-ness|n|being ready for something
un-prepare-ed|adj|not ready
explore-ation|n|traveling to discover new places
explore-er|n|a person who explores new places
profession-al|adj|doing something as a paid job; very skilled
profession-al-ly|adv|as a job; in a skilled way
profession-al-ism|n|skill and good behavior at work
un-profession-al|adj|not behaving well at work
semi-profession-al|adj|paid for a sport, but not as a full-time job
super-star|n|a very famous performer or player
co-star|n|an actor who stars in a film with another actor
final-ist|n|a player or team in the last game of a competition
final-ly|adv|at last
semi-final|n|one of the two games before the final
semi-final-ist|n|a player or team in a semi-final
semi-circle|n|half a circle
multi-task|v|to do several things at the same time
multi-task-ing|n|doing several things at once
multi-color|adj|having many colors
multi-color-ed|adj|having many colors
multi-play-er|adj|for many players at the same time
out-play|v|to play better than someone
out-door|adj|happening outside
out-run|v|to run faster than someone
run-er|n|a person who runs in races
run-ing|n|the sport of running
re-run|n|a TV show that is shown again
perform-er|n|an actor, singer or dancer
perform-ance|n|a show; how well someone does something
perform-ing|adj|done in front of people (the performing arts)
out-perform|v|to do better than others
out-number|v|to be more in number than another group
fit-ness|n|being healthy and strong
un-fit|adj|not healthy and strong
fit-ing|adj|suitable for the time or event
re-fit|v|to repair and make new again
sport-y|adj|good at sports and liking them
sport-ing|adj|about sport; playing fairly
beauty-ful|adj|very pretty or pleasant
beauty-ful-ly|adv|in a beautiful way
trend-y|adj|very fashionable at the moment
charm-ing|adj|pleasant and attractive
charm-ing-ly|adv|in a pleasant way
glamor-ous|adj|exciting, rich and attractive
music-al|adj|about music; good at music
music-al-ly|adv|in a musical way
camp-er|n|a person who stays in a tent on holiday
camp-ing|n|staying in a tent on holiday
dance-er|n|a person who dances
dance-ing|n|moving to music
swim-er|n|a person who swims
swim-ing|n|the sport of swimming
win-er|n|a person or team that wins
win-ing|adj|that wins; attractive (a winning smile)
awe-some|adj|amazing; very good
tire-some|adj|boring and annoying
tire-less|adj|never getting tired
tire-ed|adj|needing rest
tire-ing|adj|making you tired
trouble-some|adj|causing problems
whole-some|adj|good for your body or mind
hand-some|adj|good-looking
lone-ly|adj|unhappy because you are alone
lone-some|adj|lonely
lone-ly-ness|n|the feeling of being alone and unhappy
model-ing|n|the job of wearing clothes for photos
super-model|n|a very famous fashion model
game-er|n|a person who plays video games
champion-ship|n|a competition to find the best player or team
entertain-er|n|a person who entertains people
entertain-ment|n|shows, films and music that people enjoy
entertain-ing|adj|funny and interesting
celebrate-ion|n|a party or event for something special
travel-er|n|a person who is traveling
travel-ing|n|going to other places
`);

// Round 4 · Money & Advertising (B2+)
ROUND_MORPHS.push({
  // prefixes
  sub:['P','under; part of'], fore:['P','before'], up:['P','up; to a higher level'], ex:['P','out of'],
  // suffixes
  ee:['S','a person who receives','→ noun'], ant:['S','a person who does','→ noun'], ence:['S','the state of','→ noun'],
  age:['S','the amount or action of','→ noun'], ate:['S','having; showing','→ adj'],
  // roots
  fortune:['R','','noun'], profit:['R','','noun'], market:['R','','noun'], product:['R','','noun'], price:['R','','noun'],
  cost:['R','','noun'], value:['R','','noun'], bank:['R','','noun'], invest:['R','','verb'], assist:['R','','verb'],
  consult:['R','','verb'], account:['R','','noun'], serve:['R','','verb'], train:['R','','verb'], grade:['R','','noun'],
  sell:['R','','verb'], depend:['R','','verb'], prefer:['R','','verb'], differ:['R','','verb'], exist:['R','','verb'],
  short:['R','','adj'], store:['R','','verb'], post:['R','','noun'], percent:['R','','noun'], total:['R','','noun'],
  cast:['R','','verb'], see:['R','','verb'], change:['R','','verb'], port:['R','','noun'], commerce:['R','','noun'],
  brand:['R','','noun'], advertise:['R','','verb'], wealth:['R','','noun'], rich:['R','','adj'], tax:['R','','noun'],
  afford:['R','','verb'], economy:['R','','noun'], finance:['R','','noun'], credit:['R','','noun'], debt:['R','','noun'],
  consider:['R','','verb'], date:['R','','noun'], title:['R','','noun'], way:['R','','noun'], sight:['R','','noun'],
  front:['R','','noun'], buy:['R','','verb'], spend:['R','','verb'], borrow:['R','','verb'], lend:['R','','verb'],
  earn:['R','','verb'], save:['R','','verb'], charge:['R','','verb'], cash:['R','','noun'], shop:['R','','verb'],
  deliver:['R','','verb']
});
ROUND_WORDS.push(`
fortune-ate|adj|lucky
fortune-ate-ly|adv|luckily
un-fortune-ate|adj|unlucky
un-fortune-ate-ly|adv|sadly; used to say something is a pity
mis-fortune|n|bad luck
profit-able|adj|making money
profit-able-ly|adv|in a way that makes money
un-profit-able|adj|not making money
non-profit|adj|working to help people, not to make money
market-ing|n|the job of advertising and selling products
market-er|n|a person whose job is marketing
super-market|n|a large shop that sells food and other things
product-ive|adj|doing or making a lot
product-ive-ly|adv|in a way that gets a lot done
un-product-ive|adj|not getting much done
price-less|adj|worth a very large amount of money
price-ed|adj|having a certain price
over-price-ed|adj|costing more than it is worth
under-price-ed|adj|cheaper than it should be
cost-ly|adj|expensive
value-able|adj|worth a lot of money; very useful
in-value-able|adj|extremely useful
value-less|adj|worth nothing
under-value|v|to think something is worth less than it is
bank-er|n|a person who works in a bank
bank-ing|n|the business of banks
invest-or|n|a person who puts money into a business
invest-ment|n|money put into something to make a profit
re-invest|v|to put profits back into a business
assist-ant|n|a person who helps someone in their job
assist-ance|n|help
consult-ant|n|an expert who gives advice for money
consult-ation|n|a meeting to get expert advice
account-ant|n|a person who keeps the money records of a business
account-able|adj|responsible for what you do
serve-ant|n|a person paid to work in someone's house
serve-er|n|a person who brings food in a restaurant; a computer that stores data
train-ee|n|a person who is learning a job
train-er|n|a person who teaches skills or sport
train-ing|n|learning the skills for a job
train-ed|adj|taught the skills for a job
un-train-ed|adj|not taught the skills for a job
employ-ee|n|a person who works for a company
pay-ee|n|the person who is paid
inter-view-ee|n|the person who answers the questions in an interview
up-grade|v|to make something better or newer
sell-er|n|a person who sells something
up-sell|v|to persuade a customer to buy something more expensive
re-sell|v|to sell something you bought
depend-ence|n|needing someone or something
in-depend-ence|n|freedom from control by others
depend-able|adj|that you can trust
prefer-ence|n|something you like more than other things
prefer-able|adj|better or more suitable
prefer-able-ly|adv|if possible
differ-ence|n|the way two things are not the same
exist-ence|n|the state of being real
co-exist|v|to live together peacefully
co-exist-ence|n|living together peacefully
short-age|n|a lack of something that is needed
short-en2|v|to make something shorter
short-ly|adv|soon
store-age|n|space for keeping things
post-age|n|the cost of sending a letter or parcel
percent-age|n|an amount out of 100
pack-age|n|a box or parcel; a set of things sold together
use-age|n|the amount or way something is used
break-age|n|things that have been broken
sub-total|n|the total of part of a bill
total-ly|adv|completely
fore-cast|n|a statement of what will probably happen (a weather forecast)
fore-cast-er|n|a person who makes forecasts
fore-see|v|to know that something will happen in the future
fore-see-able|adj|that can be known now (the foreseeable future)
fore-tell|v|to say what will happen in the future
fore-sight|n|the ability to plan for the future
fore-front|n|the most important or newest position
ex-change|v|to give something and get something else back
ex-change-able|adj|able to be exchanged
change-able|adj|likely to change
ex-port|v|to sell goods to another country
ex-port-er|n|a company that sells goods to other countries
im-port|v|to buy goods from another country
im-port-er|n|a company that buys goods from other countries
port-able|adj|easy to carry
commerce-al|adj|about buying and selling; made to make money
commerce-al-ly|adv|for profit
non-commerce-al|adj|not made to make money
brand-ing|n|the way a company makes its name known
brand-ed|adj|having a well-known company name
re-brand|v|to change a company's name and image
advertise-er|n|a company that advertises
advertise-ment|n|a notice or short film that sells a product
advertise-ing|n|the business of making ads
wealth-y|adj|rich
rich-ly|adv|in a generous or rich way
rich-ness|n|the quality of being rich or full
en-rich|v|to make something better or richer
en-rich-ment|n|the act of making something better
tax-able|adj|that you must pay tax on
tax-ation|n|the system of taxes
afford-able|adj|cheap enough to buy
un-afford-able|adj|too expensive to buy
economy-ic|adj|about money and business
economy-ic-al|adj|not spending much money
un-economy-ic-al|adj|wasting money
economy-ist|n|a person who studies money and business
finance-al|adj|about money
finance-al-ly|adv|in a way that is about money
credit-or|n|a person or company that you owe money to
dis-credit|v|to make people stop trusting someone
debt-or|n|a person who owes money
consider-ate|adj|kind and thinking about other people
in-consider-ate|adj|not thinking about other people
consider-able|adj|large in amount
consider-able-ly|adv|much; a lot
consider-ation|n|careful thought; something you think about
up-date|v|to add the newest information
sub-title|n|words on the screen that translate what people say
sub-way|n|an underground train system
up-load|v|to send a file to the internet
buy-er|n|a person who buys something
spend-er|n|a person who spends money
spend-ing|n|the money that is spent
over-spend|v|to spend more than you have
borrow-er|n|a person who borrows money
lend-er|n|a bank or person that lends money
earn-er|n|a person who earns money
save-er|n|a person who saves money
save-ing|n|money that you keep and do not spend
charge-er|n|a device that puts power into a phone or battery
re-charge|v|to fill a battery with power again
re-charge-able|adj|able to be recharged
over-charge|v|to ask someone for too much money
cash-less|adj|using cards or phones instead of money
shop-er|n|a person who is shopping
shop-ing|n|buying things in shops
deliver-y|n|bringing goods to someone's home or business
`);

// Round 5 · Society & Environment (C1)
ROUND_MORPHS.push({
  // prefixes
  anti:['P','against'], trans:['P','across; change'], bio:['P','about life and living things'], de:['P','remove; undo'],
  ir:['P','not (before r)'], il:['P','not (before l)'],
  // suffixes
  ity:['S','the state or quality of','→ noun'], ify:['S','make; become','→ verb'], ize:['S','make; become','→ verb'],
  ible:['S','can be done','→ adj'], dom:['S','the state of','→ noun'],
  // roots
  equal:['R','','adj'], diverse:['R','','adj'], sustain:['R','','verb'], responsible:['R','','adj'], reverse:['R','','verb'],
  legal:['R','','adj'], regular:['R','','adj'], literate:['R','','adj'], logic:['R','','noun'], global:['R','','adj'],
  urban:['R','','adj'], industry:['R','','noun'], modern:['R','','adj'], real:['R','','adj'], critic:['R','','noun'],
  social:['R','','adj'], nation:['R','','noun'], culture:['R','','noun'], pollute:['R','','verb'], nature:['R','','noun'],
  environment:['R','','noun'], form:['R','','verb'], plant:['R','','verb'], forest:['R','','noun'], compose:['R','','verb'],
  free:['R','','adj'], wise:['R','','adj'], simple:['R','','adj'], class:['R','','noun'], just:['R','','adj'],
  intense:['R','','adj'], war:['R','','noun'], body:['R','','noun'], pure:['R','','adj'], access:['R','','noun'],
  convert:['R','','verb'], create:['R','','verb']
});
ROUND_WORDS.push(`
equal-ity|n|being equal, with the same rights
in-equal-ity|n|an unfair difference between groups of people
equal-ly|adv|in the same way or amount
un-equal|adj|not the same; not fair
equal-ize|v|to make things equal
diverse-ity|n|a wide range of different people or things
bio-diverse-ity|n|the number of different plants and animals in a place
diverse-ify|v|to start doing more different things
diverse-ly|adv|in many different ways
sustain-able|adj|able to continue without harming the environment
sustain-able-ly|adv|in a way that does not harm the environment
un-sustain-able|adj|not able to continue for a long time
sustain-able-ity|n|using resources so that they do not run out
responsible-ity|n|a duty to deal with something
responsible-ly|adv|in a careful and sensible way
ir-responsible|adj|not thinking about the results of your actions
ir-responsible-ly|adv|in a careless way
ir-responsible-ity|n|careless behavior
reverse-ible|adj|that can be changed back
ir-reverse-ible|adj|that can never be changed back
ir-reverse-ible-ly|adv|in a way that can never be changed back
reverse-al|n|a change to the opposite
il-legal|adj|against the law
legal-ly|adv|by law
il-legal-ly|adv|in a way that is against the law
legal-ity|n|the state of being allowed by law
il-legal-ity|n|the state of being against the law
legal-ize|v|to make something allowed by law
ir-regular|adj|not regular or normal
regular-ly|adv|often, at the same times
ir-regular-ly|adv|at different times; not in a normal pattern
regular-ity|n|the quality of happening often or in a pattern
ir-regular-ity|n|something that is not normal or correct
il-literate|adj|not able to read or write
logic-al|adj|sensible and reasonable
il-logic-al|adj|not sensible or reasonable
logic-al-ly|adv|in a sensible way
il-logic-al-ly|adv|in a way that does not make sense
global-ize|v|to spread around the world
global-ize-ation|n|the way businesses and cultures spread around the world
global-ly|adv|around the world
urban-ize|v|to change a place into a town or city
urban-ize-ation|n|the growth of towns and cities
industry-al|adj|about factories and making goods
industry-al-ize|v|to build many factories in a place
industry-al-ize-ation|n|the growth of factories and industry in a country
industry-ous|adj|hard-working
modern-ize|v|to make something more modern
modern-ize-ation|n|the act of making something modern
modern-ity|n|the quality of being modern
real-ize|v|to understand something suddenly
real-ize-ation|n|the moment when you understand something
real-ity|n|what is true and actually happens
un-real|adj|strange, like a dream
real-ist|n|a person who sees things as they really are
real-ist-ic|adj|sensible and possible
un-real-ist-ic|adj|not sensible or possible
critic-al|adj|saying what is wrong; very important
critic-al-ly|adv|in a way that judges; very seriously
un-critic-al|adj|accepting things without question
critic-ize|v|to say what is wrong with something
critic-ism|n|words that say what is wrong with something
anti-social|adj|harmful to other people; not wanting to meet people
social-ize|v|to spend time with other people
social-ly|adv|with other people; about society
social-ism|n|the belief that the state should own key industries
social-ist|n|a person who believes in socialism
nation-al|adj|about a whole country
nation-al-ly|adv|across the whole country
inter-nation-al|adj|between countries
inter-nation-al-ly|adv|around the world
multi-nation-al|adj|working in many countries
trans-nation-al|adj|across national borders
nation-al-ity|n|being a citizen of a country
nation-al-ism|n|strong love for your country
nation-al-ize|v|to put a company under the control of the government
culture-al|adj|about a society's art, beliefs and ways of life
culture-al-ly|adv|in a cultural way
multi-culture-al|adj|with people of many cultures
sub-culture|n|a group with its own ideas and style inside a larger society
pollute-ion|n|dirt and harmful things in air, water or land
pollute-er|n|a person or company that pollutes
pollute-ant|n|a harmful substance that pollutes
nature-al|adj|from nature; not made by people
un-nature-al|adj|not normal or natural
nature-al-ly|adv|of course; in a natural way
nature-al-ist|n|a person who studies plants and animals
environment-al|adj|about the natural world
environment-al-ly|adv|in a way that affects the natural world
environment-al-ist|n|a person who works to protect nature
environment-al-ism|n|the work to protect nature
trans-form|v|to change something completely
trans-form-ation|n|a complete change
re-form|v|to change and improve a system
re-form-er|n|a person who works to improve society
form-ation|n|the way something is made or develops
trans-plant|v|to move a plant or organ to a new place
re-plant|v|to plant trees or crops again
de-forest|v|to cut down all the trees in an area
de-forest-ation|n|cutting down forests
re-forest|v|to plant new trees where a forest was
re-forest-ation|n|planting new forests
de-compose|v|to slowly break down after dying
compose-er|n|a person who writes music
free-dom|n|the right to do what you want
free-ly|adv|without limits
wise-dom|n|good judgment and knowledge
wise-ly|adv|in a sensible way
un-wise|adj|not sensible
simple-ify|v|to make something easier
simple-ify-ation|n|the act of making something easier
simple-ly|adv|in an easy way; only
class-ify|v|to put things into groups
class-ify-ation|n|a way of putting things into groups
class-ic|adj|very good and popular for a long time
class-ic-al|adj|traditional in style (classical music)
class-less|adj|with no social classes
just-ify|v|to give a good reason for something
just-ify-ation|n|a good reason for doing something
un-just|adj|not fair
just-ly|adv|fairly
intense-ify|v|to make or become stronger
intense-ity|n|great strength or force
intense-ive|adj|done with a lot of effort in a short time
intense-ly|adv|very strongly
anti-war|adj|against war
pre-war|adj|before a war
anti-body|n|a substance in the body that fights illness
body-ly|adj|of the body
pure-ify|v|to make something clean
pure-ity|n|the state of being clean
im-pure|adj|not clean; mixed with something else
im-pure-ity|n|a substance that makes something less pure
pure-ly|adv|only; completely
access-ible|adj|easy to reach or use
in-access-ible|adj|impossible to reach or use
access-ible-ity|n|how easy something is to reach or use
convert-ible|adj|that can be changed into something else
convert-er|n|a device that changes one thing into another
create-ive|adj|good at making new ideas or things
create-ive-ity|n|the ability to make new ideas or things
un-create-ive|adj|not creative
create-or|n|a person who makes something new
create-ion|n|the act of making something new
re-create|v|to make something again
act-ive-ity|n|something you do for fun or interest
in-act-ive-ity|n|doing nothing
trans-act|v|to do business with someone
trans-act-ion|n|a payment or piece of business
bore-dom|n|the feeling of being bored
star-dom|n|the state of being very famous
beauty-ify|v|to make something beautiful
anti-hero|n|a main character who is not brave or good
product-ive-ity|n|how much work is done in a period of time
sense-ible|adj|showing good judgment
sense-ible-ly|adv|in a sensible way
de-grade|v|to make something worse or less respected
de-grade-able|adj|able to break down naturally
bio-de-grade-able|adj|able to break down naturally without harming the environment
de-grade-ation|n|damage that makes something worse
de-value|v|to make something worth less
de-value-ation|n|a fall in the value of money
trans-port|v|to carry people or goods from one place to another
trans-port-ation|n|ways of moving people or goods
`);
