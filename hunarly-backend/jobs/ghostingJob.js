const cron = require("node-cron");
const Application = require("../models/Application");
const { notify } = require("../services/notificationService");

const REMINDER_AFTER_DAYS = 7;
const CLOSE_AFTER_DAYS = 21;
const DAY_MS = 24 * 60 * 60 * 1000;

const daysAgo = (days) => new Date(Date.now() - days * DAY_MS);

const sendReminders = async () => {
  const stale = await Application.find({
    status: "applied",
    respondedAt: null,
    reminderSentAt: null,
    createdAt: { $lte: daysAgo(REMINDER_AFTER_DAYS) },
  }).populate("job", "title employer");

  for (const application of stale) {
    if (!application.job) continue;

    await notify(
      application.seeker,
      "applicationReminder",
      `The employer has not reviewed your application for ${application.job.title} yet`,
      "/applications",
    );
    await notify(
      application.job.employer,
      "applicationReminder",
      `An application for ${application.job.title} has been waiting ${REMINDER_AFTER_DAYS} days`,
      `/jobs/${application.job._id}/applications`,
    );

    application.reminderSentAt = new Date();
    await application.save();
  }

  return stale.length;
};

const closeStale = async () => {
  const expired = await Application.find({
    status: "applied",
    respondedAt: null,
    createdAt: { $lte: daysAgo(CLOSE_AFTER_DAYS) },
  }).populate("job", "title");

  for (const application of expired) {
    application.status = "closed";
    await application.save();

    if (application.job) {
      await notify(
        application.seeker,
        "applicationClosed",
        `Your application for ${application.job.title} was closed after ${CLOSE_AFTER_DAYS} days without a response`,
        "/applications",
      );
    }
  }

  return expired.length;
};

const runGhostingCheck = async () => {
  try {
    const reminded = await sendReminders();
    const closed = await closeStale();
    console.log(`Ghosting check: ${reminded} reminded, ${closed} closed`);
  } catch (error) {
    console.error("Ghosting check failed:", error.message);
  }
};

// Runs every day at 09:00 server time.
const startGhostingJob = () => {
  cron.schedule("0 9 * * *", runGhostingCheck);
};

module.exports = { startGhostingJob, runGhostingCheck };
