## Purpose

Lets learners hand in assignment work inside a course and lets trainers grade it, with marks, feedback and resubmission.

## ADDED Requirements

### Requirement: Assignment brief
An assignment SHALL have instructions, how the learner answers (file, text, or both), total marks and pass marks, and attachments like any lesson.

#### Scenario: File answer
- **WHEN** an assignment accepts files only
- **THEN** the learner sees a file upload and no text box

### Requirement: Submit
The learner SHALL submit an answer of the allowed kind; it SHALL show as Submitted with the date. While not graded the learner MAY replace the submission. After submitting, the learner SHALL see its state: Submitted, Passed (marks and feedback), Failed (marks and feedback), or Returned (feedback, with Resubmit).

#### Scenario: Returned
- **WHEN** the trainer returns a submission with feedback
- **THEN** the learner sees Returned with the feedback and can resubmit

### Requirement: Grading queue
The Teach panel SHALL have a **Submissions** page listing submissions for the courses the acting person teaches (admins see all), waiting first, with learner, course, lesson and date, filterable Waiting / Graded. Opening one SHALL show the answer (text and files to download) and let the grader enter marks and feedback, then Pass, Fail or Return for resubmission.

#### Scenario: Grade a submission
- **WHEN** a trainer opens a waiting submission, enters 8 of 10 with feedback and clicks Pass
- **THEN** it moves to Graded and the learner sees Passed 8/10 with the feedback

### Requirement: Learner notice
A graded or returned submission SHALL appear in the learner's Dashboard Needs-you list until opened.

#### Scenario: Notice
- **WHEN** a submission is returned
- **THEN** the learner's Dashboard lists it with Open, leading to the assignment
