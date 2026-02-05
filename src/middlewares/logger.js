const { RecordLogModel } = require("../models/recordLog.model");
const { safeParse, getSignificantStack } = require("../utils/functions");
const { LeaderModel } = require("../models/leader.model");
const { UserModel } = require("../models/user.model");
const { SellerModel } = require("../models/seller.model");
const { Supervisor, SupervisorModel } = require("../models/supervisor.model");

const moment = require("moment");

const jwt = require("jsonwebtoken");
const bluebird = require("bluebird");
bluebird.promisifyAll(jwt);

function loggingMiddleware(req, res, next) {
  // 2. Hijack `res.send` (and `res.json`, which calls send internally)
  const oldSend = res.send;
  let responseBody; // will hold whatever we send back

  res.send = function sendOverload(body) {
    responseBody = body;
    const parsedBody = safeParse(body);
    // const relevantReponse = parsedBody?.response
    //   ? parsedBody?.response
    //   : parsedBody;
    
    const relevantReponse = parsedBody?.response 
    ? parsedBody?.response
    : parsedBody;
    console.log(relevantReponse, 11111111111)
    return oldSend.call(this, JSON.stringify(relevantReponse));
  };
  // 3. When the response is done, log everything
  res.on("finish", async () => {
    if (req.method !== "GET") {
      // 1. Grab client bits
      const clientInfo = {
        ip: req.ip,
        method: req.method,
        url: req.originalUrl,
        headers: req.headers,
        timestamp: new Date().toISOString(),
        body: req?.body,
        user: req?.user || null,
        // you can add more (user-agent parse, geo‑ip, etc.)
      };

      if (typeof responseBody === "string") {
        const parsedServerResponseBody = safeParse(responseBody);
        // const stringifiedServerResponse = JSON.stringify(
        //   parsedServerResponseBody?.response
        // );
        try {
          if (parsedServerResponseBody?.response?.token) {
            let decoded = await jwt.verifyAsync(
              parsedServerResponseBody?.response?.token,
              process.env.TOKEN_SECRET_KEY
            );

            clientInfo["user"] = decoded;
          }
        } catch (error) {
          console.log("Log yozishda xatolik >>>>", error?.message);
        }

        const serverInfo = {
          statusCode: res.statusCode,
          responseTime: `${Date.now() - new Date(clientInfo.timestamp).getTime()
            }ms`,
          // body: stringifiedServerResponse,
          // you could also log res.getHeaders(), etc.
        };

        if (parsedServerResponseBody?.options?.globalError?.stack) {
          parsedServerResponseBody.options.globalError = getSignificantStack(
            parsedServerResponseBody?.options?.globalError
          ); // errorning stackidan eng kerakli joyini qirqib beriladi
          // parsedServerResponseBody.options.globalError.stack =
          //   getSignificantStack(parsedServerResponseBody?.options?.globalError); // errorning stackidan eng kerakli joyini qirqib beriladi
        }

        if (parsedServerResponseBody?.options?.catchError?.stack) {
          parsedServerResponseBody.options.catchError = getSignificantStack(
            parsedServerResponseBody?.options?.catchError
          ); // errorning stackidan eng kerakli joyini qirqib beriladi
          // parsedServerResponseBody.options.catchError.stack = getSignificantStack(
          //   parsedServerResponseBody?.options?.catchError
          // ); // errorning stackidan eng kerakli joyini qirqib beriladi
        }

        let userData = null;
        // console.log(clientInfo)
        if (clientInfo?.user?._id) {
          let userDataByLeader = await LeaderModel.findById(
            clientInfo?.user?._id
          );
          let userDataByUser = await UserModel.findById(clientInfo?.user?._id);
          let userDataBySeller = await SellerModel.findById(
            clientInfo?.user?._id
          );
          let userDataBySupervisor = await SupervisorModel.findById(
            clientInfo?.user?._id
          );

          if (userDataByLeader) {
            userData = userDataByLeader;
          }

          if (userDataByUser) {
            userData = userDataByUser;
          }

          if (userDataBySeller) {
            userData = userDataBySeller;
          }

          if (userDataBySupervisor) {
            userData = userDataBySupervisor;
          }
        }

        const data = {
          // province: userData?.province || null,
          // region: userData?.region || null, // shaxar/tumanlar
          // market: userData?.market || null, // bozor
          province:
            userData?.province ||
            parsedServerResponseBody?.trash?.province ||
            null,
          region:
            userData?.region || parsedServerResponseBody?.trash?.region || null, // shaxar/tumanlar
          market:
            userData?.market || parsedServerResponseBody?.trash?.market || null, // bozor
          user: null, // tokendan yechilgan user datasi
          headers: clientInfo.headers, // request.headers
          body: clientInfo.body, // request.body
          // error: parsedServerResponseBody?.options || null, // xatolikni to'liq tafsilotlari
          error:parsedServerResponseBody?.options || parsedServerResponseBody?.trash?.catchError || null, // xatolikni to'liq tafsilotlari
          ip: clientInfo?.headers['x-forwarded-for'] || "local",
          // ip: clientInfo?.ip,
          // imageUrl: { type: String, default: null },
          date: moment().format("YYYY-MM-DD HH:mm:ss"), // YYYY-MM-DD HH:mm:ss
          statusCode: serverInfo?.statusCode, // server qaytargan status kod
          method: clientInfo?.method, // so'rov metodi > POST, PUT, GET, ...
          url: clientInfo?.url, // so'rov qilingan url
          message:
            parsedServerResponseBody?.options?.message || "Noma'lum amal", // so'rovning maqsadi
          // docsCount: parsedServerResponseBody?.response?.length ? parsedServerResponseBody?.response?.length : 1, // bazadan olingan doclar soni
          pavilion: parsedServerResponseBody?.trash?.pavilion || null, // pavilyon
          block: parsedServerResponseBody?.trash?.block || null, // block
          places: parsedServerResponseBody?.trash?.places || [], // rastalar
          supervisor: parsedServerResponseBody?.trash?.supervisor || null,
          seller: parsedServerResponseBody?.trash?.seller || null,
          platform: parsedServerResponseBody?.trash?.platform || parsedServerResponseBody?.options?.trash?.platform || null,
          category: parsedServerResponseBody?.trash?.category || parsedServerResponseBody?.options?.trash?.category || null
        };

        if (clientInfo?.user) {
          data["user"] = {
            _id: clientInfo?.user?._id,
            role: clientInfo?.user?.role,
            ...clientInfo?.user?.title,
          };
        }

        // keraksiz keylarni delete qilinadi
        if (data.error?.catchError?.code == null)
          delete data.error?.catchError?.code;
        if (data.error?.catchError?.trash) delete data.error?.catchError?.trash;
        if (data.error?.message) delete data.error?.message;
        if (data.error?.trash) delete data.error?.trash;
        if (data.body?.trash) delete data.body?.trash;

        await RecordLogModel.create(data);
      }
    }
  });

  next();
}

module.exports = { loggingMiddleware };
