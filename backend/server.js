require("dotenv").config();
const express   = require("express");
const mongoose  = require("mongoose");
const cors      = require("cors");
const path      = require("path");

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ["http://localhost:3000","http://127.0.0.1:3000"], credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.join(__dirname, process.env.UPLOAD_DIR || "uploads")));
app.use((req,_res,next)=>{ console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`); next(); });

app.use("/api/auth",      require("./routes/auth"));
app.use("/api/tourists",  require("./routes/tourists"));
app.use("/api/alerts",    require("./routes/alerts"));
app.use("/api/incidents", require("./routes/incidents"));
app.use("/api/stats",     require("./routes/stats"));
app.get ("/api/health",   (_,r)=>r.json({status:"OK",db:mongoose.connection.readyState===1?"connected":"disconnected",timestamp:new Date().toISOString()}));
app.use ((_,res)=>res.status(404).json({error:"Route not found"}));
app.use ((err,_req,res,_next)=>res.status(err.status||500).json({success:false,error:err.message||"Server error"}));

async function seed() {
  const Tourist=require("./models/Tourist"),Alert=require("./models/Alert"),User=require("./models/User"),IR=require("./models/IncidentReport");
  if(await Tourist.countDocuments()>0) return;
  console.log("🌱 Seeding...");
  const admin=await User.create({name:"Suresh Kumar",email:"admin@safetour.gov.in",password:"Admin@123",role:"admin"});
  const td=[
    {fullName:"Arjun Mehta",    passport:"P1234567", nationality:"Indian",  startDate:"2024-12-01",endDate:"2024-12-15",emergencyName:"Rahul Mehta",   emergencyPhone:"+91-9876543210",location:"Marina Beach, Chennai",      lat:13.0499,lng:80.2824,safetyScore:92,status:"Safe"},
    {fullName:"Sophie Laurent", passport:"FR9876543",nationality:"French",  startDate:"2024-12-03",endDate:"2024-12-20",emergencyName:"Pierre Laurent", emergencyPhone:"+33-612345678", location:"Mahabalipuram Shore Temple", lat:12.6269,lng:80.1927,safetyScore:78,status:"Caution"},
    {fullName:"Kenji Tanaka",   passport:"JP5544332",nationality:"Japanese",startDate:"2024-12-05",endDate:"2024-12-18",emergencyName:"Yuki Tanaka",    emergencyPhone:"+81-9012345678",location:"Ooty Lake",                  lat:11.4064,lng:76.6932,safetyScore:45,status:"High Risk"},
    {fullName:"Priya Nair",     passport:"K7654321", nationality:"Indian",  startDate:"2024-12-01",endDate:"2024-12-10",emergencyName:"Suresh Nair",    emergencyPhone:"+91-9988776655",location:"Meenakshi Temple, Madurai",  lat:9.9195, lng:78.1193,safetyScore:95,status:"Safe"},
    {fullName:"David Okonkwo",  passport:"NG2233445",nationality:"Nigerian",startDate:"2024-12-06",endDate:"2024-12-22",emergencyName:"Chidi Okonkwo",  emergencyPhone:"+234-8012345678",location:"Kodaikanal Lake",            lat:10.2381,lng:77.4892,safetyScore:61,status:"Caution"},
    {fullName:"Emma Wilson",    passport:"GB1122334",nationality:"British", startDate:"2024-12-04",endDate:"2024-12-19",emergencyName:"James Wilson",   emergencyPhone:"+44-7912345678",location:"Unknown",                    lat:11.9416,lng:79.8083,safetyScore:12,status:"Missing"},
  ];
  const ts=[];
  for(const t of td){ const doc=await Tourist.create({...t,startDate:new Date(t.startDate),endDate:new Date(t.endDate),registeredBy:admin._id}); ts.push(doc); }
  const ad=[
    {type:"Geo-fence Violation",   ti:2,loc:"Restricted Zone, Nilgiris", sev:"high",    desc:"Tourist entered restricted forest area."},
    {type:"Panic Button Triggered",ti:1,loc:"ECR Highway, Chennai",       sev:"critical",desc:"SOS activated. Emergency contacts notified."},
    {type:"Inactivity Detected",   ti:4,loc:"Kodaikanal Lake",            sev:"medium",  desc:"No GPS activity for over 45 minutes."},
    {type:"Geo-fence Violation",   ti:5,loc:"Unknown Sector",             sev:"critical",desc:"Signal lost. Missing report filed."},
    {type:"Inactivity Detected",   ti:0,loc:"Marina Beach",               sev:"low",     desc:"Brief inactivity. Tourist confirmed safe."},
  ];
  for(const a of ad) await Alert.create({type:a.type,touristId:ts[a.ti]._id,touristName:ts[a.ti].fullName,location:a.loc,severity:a.sev,description:a.desc});
  await IR.create({title:"Wallet theft at Marina Beach",description:"Tourist reported wallet stolen near Marina Beach food stalls.",type:"Theft",touristId:ts[0]._id,touristName:ts[0].fullName,location:"Marina Beach, Chennai",severity:"medium",reportedBy:admin._id});
  console.log("✅ Seeded");
}

mongoose.connect(process.env.MONGODB_URI||"mongodb://localhost:27017/safetour")
  .then(async()=>{
    console.log("✅ MongoDB connected");
    await seed();
    app.listen(PORT,()=>{ console.log(`\n🛡️  SafeTour API → http://localhost:${PORT}\n`); });
  })
  .catch(err=>{ console.error("❌ MongoDB failed:",err.message); process.exit(1); });
