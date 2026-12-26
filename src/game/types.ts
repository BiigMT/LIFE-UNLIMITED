export type Difficulty = 'relaxed' | 'realistic' | 'hardcore'
export type Housing = 'family_home' | 'shared_room' | 'own_room'
export type EducationStatus = 'eet_student' | 'secondary_completed' | 'other'
export type RelationshipStatus = 'dating' | 'single'
export interface CharacterSetup { name:string; stageName:string; city:string; age:number; startingMoney:number; housing:Housing; difficulty:Difficulty; educationStatus:EducationStatus; relationshipStatus:RelationshipStatus }
export interface LifeStats { health:number; energy:number; mood:number; fitness:number; stress:number; reputation:number; education:number; music:number; football:number; acting:number; social:number }
export interface PersonalityTraits { confidence:number; discipline:number; intelligence:number; creativity:number; socialSkills:number; patience:number; ambition:number; kindness:number; riskTaking:number; responsibility:number }
export interface FinanceState { cash:number; bank:number; incomeThisWeek:number; expensesThisWeek:number; debt:number; savings:number; investments:number; assets:string[] }
export interface Relationship { id:string; name:string; role:string; closeness:number; trust:number; status:string; notes:string; memories:string[]; occupation?:string; location?:string; personality?:string; mood?:string; relationshipStage?:string; lastInteractionWeek?:number; ambition?:string; schedule?:string[]; currentActivity?:string; stressLevel?:number; moneyPressure?:number; partnerId?:string|null; socialStanding?:number }
export interface EducationState { institution:string; programme:string; status:'studying'|'completed'|'not_enrolled'; attendance:number; gradeAverage:number; assignments:number; examReadiness:number; stress:number }
export interface CareerTrack { field:'music'|'football'|'acting'|'engineering'|'employment'|'business'; level:string; active:boolean; experience:number; income:number; reputation:number }
export interface MusicRelease { title:string; type:'single'|'EP'|'mixtape'|'album'; week:number; year:number; streams:number; royaltyRate:number; totalRoyalties:number }
export interface MusicState { studioSkill:number; catalogue:MusicRelease[]; demos:string[]; label:string; dealOffer:string; rival:string; industryReputation:number; lastReleaseWeek:number; disputes:string[] }
export interface FootballState { club:string; division:string; position:string; contractWeeks:number; wage:number; trialInvites:string[]; transferOffers:string[]; transferHistory:string[]; matches:number; goals:number; assists:number; injuries:number; fitnessStatus:string; agent:string }
export interface ActingState { credits:string[]; auditions:number; roles:number; classes:number; agent:string; currentProduction:string; totalEarnings:number; reviews:string[] }
export interface Business { name:string; type:string; weeklyRevenue:number; weeklyCosts:number; reputation:number; owned:boolean }
export interface PropertyAsset { name:string; type:string; value:number; weeklyRent:number; owned:boolean }
export interface VehicleAsset { name:string; value:number; weeklyRunningCost:number; owned:boolean }
export interface SocialPost { text:string; week:number; year:number; likes:number; comments:number; followersGained:number }
export interface LifeScenario { id:string; title:string; description:string; source:string; choices:{id:string;label:string;detail:string}[] }
export interface LifeEvent { id:string; week:number; year:number; category:string; title:string; description:string; impact:string }
export interface WeeklyChoice { id:LifeAction; title:string; description:string; category:string }
export interface WorldActivityState { id:string; name:string; place:string; minutes:number; remainingMinutes:number; cost:number; energy:number; skill?:'education'|'music'|'football'|'acting'; gain:number; description:string }
export interface WorldTravelState { destination:string; remainingMinutes:number; paidFare:number }
export interface GameState {
 id:string; character:CharacterSetup; stats:LifeStats; personality:PersonalityTraits; finances:FinanceState; relationships:Relationship[];
 npcConnections?:{from:string;to:string;type:string;strength:number;history:string[]}[]; education:EducationState; careers:CareerTrack[]; followers:number;
 week:number; year:number; ageWeeks:number; actionsThisWeek:number; weeklyChoices:WeeklyChoice[]; worldTimeMinutes?:number; worldDay?:number; worldLocation?:string;
 worldActivity?:WorldActivityState; worldTravel?:WorldTravelState; worldTransport?:number; returnTicketTo?:string;
 events:LifeEvent[]; pendingScenario:LifeScenario|null; achievements:string[]; createdAt:number; updatedAt:number;
 musicIndustry:MusicState; footballCareer:FootballState; actingCareer:ActingState; businesses:Business[]; properties:PropertyAsset[]; vehicles:VehicleAsset[];
 travelHistory:string[]; socialPosts:SocialPost[]; npcMemoryLog:string[]; phoneMessages:PhoneMessage[]; phoneCalls:PhoneCall[]; worldSocialPosts:WorldSocialPost[]
}
export type LifeAction = 'study'|'music_practice'|'music_record'|'music_release'|'music_network'|'music_deal'|'football_training'|'football_trial'|'football_match'|'football_contract'|'football_transfer'|'acting_practice'|'acting_audition'|'acting_role'|'casual_work'|'spend_time_deborah'|'meet_people'|'rest'|'family_time'|'business_start'|'business_manage'|'property_invest'|'vehicle_buy'|'financial_invest'|'travel'|'social_post'|'custom'
export interface PhoneMessage { id:string; from:string; to:string; text:string; week:number; year:number; incoming:boolean; topic:string }
export interface PhoneCall { id:string; contact:string; reason:string; week:number; year:number; incoming:boolean; active:boolean; transcript:{speaker:string;text:string}[] }
export interface WorldSocialPost { id:string; author:string; handle:string; platform:string; text:string; week:number; year:number; likes:number; comments:number; topic:string }
