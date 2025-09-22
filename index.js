import express from 'express';
import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js"; 
import {SSEServerTransport} from "@modelcontextprotocol/sdk/server/sse.js"; 
import {z} from 'zod'



const server = new McpServer({
    name:"example-server", 
    version:"1.0.0"
 
}); 

// ... set up server resources , tools and prompts ...

const app = express(); 




server.tool(
  "getFarmerRecordByDate", // tool name
  "Fetches the  daily or date specific record of a farmer for a given shop and date", // description
  {
  shopId: z.string().uuid(),    // always string, validate as UUID
  farmerId: z.string().uuid(),  // always string, validate as UUID
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) // ISO date
}
,
  async (args) => {
    const { shopId, farmerId, date } = args;

    try {
      // Replace with your Express backend URL
      const url = "http://localhost:3000/farmer/Query/getRecordOfFarmerByDate";
      
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopId, farmerId, date })
      });

      const data = await response.json();

      if (response.ok) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data.records, null, 2) // nicely formatted JSON
            }
          ]
        };
      } else {
        return {
          content: [
            {
              type: "text",
              text: `Error fetching records: ${data.error || "Unknown error"}`
            }
          ]
        };
      }
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to fetch records: ${err.message}`
          }
        ]
      };
    }
  }
);


server.tool(
  "getFarmerRecordByDateRange", // tool name
  "Fetches daily records of a farmer for a given shop between startDate and endDate", // description
  {
    shopId: z.string().uuid(),       // always string, validate as UUID
    farmerId: z.string().uuid(),     // always string, validate as UUID
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "startDate must be YYYY-MM-DD"),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "endDate must be YYYY-MM-DD")
  },
  async (args) => {
    const { shopId, farmerId, startDate, endDate } = args;

    try {
      // Your Express backend URL for fetching records by date range
      const url = "http://localhost:3000/farmer/Query/getRecordByDateRange";
      
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopId, farmerId, startDate, endDate })
      });

      const data = await response.json();

      if (response.ok) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(data.records, null, 2) // nicely formatted JSON
            }
          ]
        };
      } else {
        return {
          content: [
            {
              type: "text",
              text: `Error fetching records: ${data.error || "Unknown error"}`
            }
          ]
        };
      }
    } catch (err) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to fetch records: ${err.message}`
          }
        ]
      };
    }
  }
);
// Tool: get current date in yyyy-mm-dd format




const transports = {};


app.get("/sse", async(req, res)=>{
    const transport = new SSEServerTransport('/messages', res); 
    transports[transport.sessionId]= transport;

    res.on("close", ()=>{
        delete transports[transport.sessionId];
    }); 
    await server.connect(transport);

}); 


app.post("/messages", async(req, res)=>{
    const sessionId = req.query.sessionId;
    const transport = transports[sessionId];


     if(transport)
     {
        await transport.handlePostMessage(req, res);
     }
     else{
        res.status(400).send("No transport found for sessionId");
     }

}); 

const connect = async function ()
{

    app.listen(3001, ()=>{
    console.log("Server is Running at the 3000")
}); 

     
}

connect(); 


