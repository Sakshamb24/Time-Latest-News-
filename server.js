const http = require("http"); // local server
const https = require("https"); // request on safe servers

const PORT = 5000;
const link = "https://time.com/feed/";

function getLink(cb) { // fetching the time.com xml rss 
  https.get(link, (res) => {
    let data = "";
    res.on("data", c => data += c); // appending the chunks one by one as thye are coming in empty data
    res.on("end", () => cb(data));
  }).on("error", () => cb("")); // returning empty if not found 
}
//fn for first 6 stories 
function getStories(xml) {
  return xml.split("<item>").slice(1, 7).map(item => ({
    title: item.split("<title>")[1]?.split("</title>")[0] // picking the only title 
              ?.replace("<![CDATA[", "").replace("]]>", "").trim(),
    link: item.split("<link>")[1]?.split("</link>")[0]?.trim() // take string b/w <link></link>
  }))
}
//server creation 
http.createServer((req, res) => {
  if (req.url === "/getTimeStories") { // if req is for getStories fetch data 
    getLink(xml => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(getStories(xml), null, 2)); // json format 
    });
  } else {
    res.writeHead(404); // for errors or wrong route 
    res.end("Not Found");
  }
}).listen(PORT, () => console.log(`Running on port http://localhost:5000/getTimeStories`));
     