// Source: project dossier EN/ES, rev. 3 dated 26 Dec 2026. All amounts are EUR.
// Published rounded totals are retained rather than silently recalculating them.
export const project={
 area:5000,premiumTents:5,privateTents:2,campingPitches:14,originalPitchTarget:20,premiumPrice:475,premiumCapacity:10,departures:4,days:30,bakeryDays:26,
 site:[["Premium guest tents",1000],["Private family tents (separate approval)",650],["Dining, field kitchen and class area",350],["Above-ground pool and massage tent",200],["14 camping pitches",1650],["Castrum visitor activity area",500],["Mobile bakery",100],["Reception, shop, sanitation and circulation",550]],
 scenarios:[
 {name:"Low",guests:12,occupancy:15,receipts:10215,net:9129,cost:8675,result:454,cash:1354,annual:5452,visitors:108,loaves:100,labour:3000, revenues:[5700,1260,1000,400,1162,433,100,160],costs:[720,565,145,189,380,324,122,79,3000,450,1200,600,900],admissions:[24,16,5,15,8,1],breadClasses:4,massage:4},
 {name:"Base",guests:24,occupancy:30,receipts:22136,net:19715,cost:13352,result:6363,cash:7263,annual:76354,visitors:295,loaves:260,labour:3900,revenues:[11400,2520,2385,900,3155,1126,250,400],costs:[1440,1348,327,378,759,885,316,198,3900,450,1600,850,900],admissions:[60,40,15,40,20,3],breadClasses:10,massage:10},
 {name:"High",guests:36,occupancy:50,receipts:35037,net:31161,cost:19801,result:11360,cash:12260,annual:136321,visitors:490,loaves:390,labour:5900,revenues:[17100,4200,4000,1600,5328,1689,400,720],costs:[2160,2261,582,630,1162,1470,479,357,5900,450,2200,1250,900],admissions:[96,64,25,70,35,5],breadClasses:16,massage:18}],
 revenueNames:["Premium stays","Camping","Shop (excl. bread)","Extra meals, drinks & courses","Castrum tickets and workshops","Retail bread","Separate bread courses","Massage"],
 costNames:["Package meals, visits & transport","Shop stock","Extra food ingredients","Camping supplies","Payment fees","Castrum materials","Bread inputs and courses","Massage contractor","Staffing & social charges","Lease","Utilities, insurance & marketing","Maintenance, admin & other","Depreciation"],
 capital:[["Five furnished guest tents",15000],["Four rental tents",2000],["Removable kitchen and dining",8000],["Water, sanitation, electrical and network",20000],["Reception, shop and storage",4000],["Pool and massage equipment",3000],["Castrum tents, props and activity stations",6000],["Bakery equipment, excluding stock",1530],["Access, site preparation and paths",7000],["Technical studies, permits and design",5000],["Safety and accessibility equipment",3000]],
 capex:74530,contingency:11200,stockDeposit:1450,workingCapital:21000,totalFunding:108180,
 seasonal:{months:[4,5,3],receipts:256649,net:228573,cost:160861,result:67712,cash:78512}
};
