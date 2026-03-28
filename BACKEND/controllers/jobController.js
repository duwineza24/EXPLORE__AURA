const Job  = require("../models/Job");
const fs   = require("fs");
const path = require("path");

const getImagePaths = (files) =>
  files ? files.map((f) => "/uploads/" + f.filename) : [];

const deleteImages = (images = []) => {
  images.forEach((imgPath) => {
    const full = path.join(__dirname, "..", imgPath);
    if (fs.existsSync(full)) fs.unlinkSync(full);
  });
};

// POST JOB
const postJob = async (req, res) => {
  try {
   const { title, description, location, pay, date, category, requiredFields, contactEmail } = req.body;
    const images = getImagePaths(req.files);

    const job = await Job.create({
      title, description, location, pay, date, category,
      images,
      postedBy: req.user._id,
      requiredFields: requiredFields ? JSON.parse(requiredFields) : [],
      contactEmail: contactEmail || req.user.email,
    });

    res.status(201).json({ message: "Job posted successfully", job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL JOBS
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate("postedBy", "name email");
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY JOBS
const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id })
      .populate("postedBy", "name email");
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE JOB
const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("postedBy", "name email");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE JOB
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update this job" });

    const { title, description, location, pay, date, category, removeImages } = req.body;

    job.title       = title       ?? job.title;
    job.description = description ?? job.description;
    job.location    = location    ?? job.location;
    job.pay         = pay         ?? job.pay;
    job.date        = date        ?? job.date;
    job.category    = category    ?? job.category;
    job.requiredFields = req.body.requiredFields ? JSON.parse(req.body.requiredFields) : job.requiredFields;
    job.contactEmail  = req.body.contactEmail || job.contactEmail;
    

    if (removeImages) {
      const toRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      deleteImages(toRemove);
      job.images = job.images.filter((img) => !toRemove.includes(img));
    }

    if (req.files && req.files.length > 0) {
      job.images = [...(job.images || []), ...getImagePaths(req.files)];
    }

    await job.save();
    res.json({ message: "Job updated successfully", job });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE JOB
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to delete this job" });

    deleteImages(job.images);
    await job.deleteOne();
    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// APPLY FOR JOB
const applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("postedBy", "name email");
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy._id.toString() === req.user._id.toString())
      return res.status(400).json({ message: "You cannot apply to your own job" });

    const alreadyApplied = job.applications?.some(
      (app) => app.applicant.toString() === req.user._id.toString()
    );
    if (alreadyApplied)
      return res.status(400).json({ message: "You have already applied for this job" });
const { answers, coverLetter } = req.body;
    job.applications.push({
      applicant: req.user._id,
      answers: answers || {},
      coverLetter: coverLetter || "",
      appliedAt: new Date(),
      status: "pending",
    });

   await job.save();
// send email to employer — don't fail if email fails
if (job.contactEmail) {
  try {
    const { sendApplicationEmail } = require("../utils/sendEmail");
    await sendApplicationEmail({
      to: job.contactEmail,
      jobTitle: job.title,
      applicantName: req.user.name,
      applicantEmail: req.user.email,
      answers: answers || {},
    });
  } catch (emailErr) {
    console.log("Email failed (non-critical):", emailErr.message);
  }
}
res.json({ message: "Application submitted successfully", job });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY APPLICATIONS
const getMyApplications = async (req, res) => {
  try {
    const jobs = await Job.find({ "applications.applicant": req.user._id })
      .populate("postedBy", "name email");

    const result = jobs.map((job) => {
      const myApp = job.applications.find(
        (app) => app.applicant.toString() === req.user._id.toString()
      );
      return {
        job: {
          _id: job._id, title: job.title, description: job.description,
          location: job.location, pay: job.pay, date: job.date,
          category: job.category, postedBy: job.postedBy, images: job.images,
        },
        application: myApp,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET JOB APPLICATIONS
const getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("applications.applicant", "name email phone");
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to view applications" });

    res.json({
      job: job.title,
      totalApplications: job.applications.length,
      applications: job.applications,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE APPLICATION STATUS
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id, applicantId } = req.params;

    const validStatuses = ["pending", "accepted", "rejected"];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: "Status must be: pending, accepted, or rejected" });

    const job = await Job.findById(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update application status" });

    const application = job.applications.find(
      (app) => app.applicant.toString() === applicantId
    );
    if (!application) return res.status(404).json({ message: "Application not found" });

    application.status = status;
    await job.save();
    const createNotification = require("../utils/createNotification");
await createNotification({
  recipient: applicantId,
  type: "application_status",
  title: status === "accepted" ? "Application Accepted! 🎉" : "Application Update",
  message: status === "accepted"
    ? `Congratulations! Your application for "${job.title}" was accepted!`
    : `Your application for "${job.title}" was not accepted this time.`,
});
    res.json({ message: "Application status updated to " + status, application });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  postJob, getJobs, getMyJobs, getJob, updateJob, deleteJob,
  applyForJob, getMyApplications, getJobApplications, updateApplicationStatus,
};