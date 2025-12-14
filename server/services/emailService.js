import nodemailer from 'nodemailer';

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }

    // Send welcome email to new user
    async sendWelcomeEmail(user, password = null) {
        const subject = 'Welcome to School Management System';
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
                    .content { padding: 30px; background: #f9f9f9; }
                    .credentials { background: #fff; padding: 20px; border-left: 4px solid #4CAF50; margin: 20px 0; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>School Management System</h1>
                    </div>
                    <div class="content">
                        <h2>Welcome, ${user.firstName} ${user.lastName}!</h2>
                        <p>Your account has been successfully created in our School Management System.</p>
                        <p><strong>Role:</strong> ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
                        ${password ? `
                        <div class="credentials">
                            <p><strong>Login Credentials:</strong></p>
                            <p><strong>Email:</strong> ${user.email}</p>
                            <p><strong>Password:</strong> ${password}</p>
                            <p><em>Please change your password after first login.</em></p>
                        </div>
                        ` : ''}
                        <p>You can now login to the system using your credentials.</p>
                        <p>If you have any questions, please contact the administration.</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} School Management System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        await this.sendEmail(user.email, subject, html);
    }

    // Send password reset email
    async sendPasswordResetEmail(user, resetToken) {
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
        
        const subject = 'Password Reset Request';
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #f44336; color: white; padding: 20px; text-align: center; }
                    .content { padding: 30px; background: #f9f9f9; }
                    .button { display: inline-block; padding: 12px 24px; background: #4CAF50; color: white; text-decoration: none; border-radius: 4px; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Password Reset Request</h1>
                    </div>
                    <div class="content">
                        <h2>Hello, ${user.firstName}!</h2>
                        <p>You have requested to reset your password for the School Management System.</p>
                        <p>Click the button below to reset your password:</p>
                        <p style="text-align: center; margin: 30px 0;">
                            <a href="${resetUrl}" class="button">Reset Password</a>
                        </p>
                        <p>If you did not request this password reset, please ignore this email.</p>
                        <p><strong>Note:</strong> This link will expire in 1 hour.</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} School Management System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        await this.sendEmail(user.email, subject, html);
    }

    // Send result notification to student/parent
    async sendResultNotification(student, result, parentEmail = null) {
        const emails = [student.email];
        if (parentEmail) emails.push(parentEmail);

        const subject = `Exam Result Published: ${result.examType}`;
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #2196F3; color: white; padding: 20px; text-align: center; }
                    .content { padding: 30px; background: #f9f9f9; }
                    .result { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 4px; margin: 20px 0; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Exam Result Published</h1>
                    </div>
                    <div class="content">
                        <h2>Dear ${student.firstName} ${student.lastName},</h2>
                        <p>Your ${result.examType} exam result has been published.</p>
                        
                        <div class="result">
                            <h3>Result Details:</h3>
                            <p><strong>Subject:</strong> ${result.subject}</p>
                            <p><strong>Exam Type:</strong> ${result.examType}</p>
                            <p><strong>Exam Date:</strong> ${new Date(result.examDate).toLocaleDateString()}</p>
                            <p><strong>Obtained Marks:</strong> ${result.obtainedMarks} / ${result.totalMarks}</p>
                            <p><strong>Percentage:</strong> ${result.percentage}%</p>
                            <p><strong>Grade:</strong> ${result.grade}</p>
                            ${result.remarks ? `<p><strong>Remarks:</strong> ${result.remarks}</p>` : ''}
                        </div>
                        
                        <p>You can view all your results by logging into the School Management System.</p>
                        <p>If you have any questions about your results, please contact your teacher.</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} School Management System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        for (const email of emails) {
            await this.sendEmail(email, subject, html);
        }
    }

    // Send attendance notification to parent
    async sendAttendanceNotification(student, attendance, parentEmail) {
        const subject = `Attendance Update for ${student.firstName} ${student.lastName}`;
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #FF9800; color: white; padding: 20px; text-align: center; }
                    .content { padding: 30px; background: #f9f9f9; }
                    .attendance { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 4px; margin: 20px 0; }
                    .status-present { color: #4CAF50; font-weight: bold; }
                    .status-absent { color: #f44336; font-weight: bold; }
                    .status-late { color: #FF9800; font-weight: bold; }
                    .status-excused { color: #2196F3; font-weight: bold; }
                    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Attendance Update</h1>
                    </div>
                    <div class="content">
                        <h2>Dear Parent/Guardian,</h2>
                        <p>This is to inform you about today's attendance for ${student.firstName} ${student.lastName}.</p>
                        
                        <div class="attendance">
                            <h3>Attendance Details:</h3>
                            <p><strong>Date:</strong> ${new Date(attendance.date).toLocaleDateString()}</p>
                            <p><strong>Status:</strong> 
                                <span class="status-${attendance.status}">
                                    ${attendance.status.charAt(0).toUpperCase() + attendance.status.slice(1)}
                                </span>
                            </p>
                            ${attendance.lateMinutes > 0 ? `<p><strong>Late by:</strong> ${attendance.lateMinutes} minutes</p>` : ''}
                            ${attendance.isExcused ? `<p><strong>Excused:</strong> Yes (${attendance.excuseReason})</p>` : ''}
                            ${attendance.remarks ? `<p><strong>Remarks:</strong> ${attendance.remarks}</p>` : ''}
                            <p><strong>Marked by:</strong> ${attendance.markedBy}</p>
                        </div>
                        
                        <p>Please ensure your child maintains good attendance for academic success.</p>
                        <p>If you have any concerns, please contact the school administration.</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>&copy; ${new Date().getFullYear()} School Management System. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        await this.sendEmail(parentEmail, subject, html);
    }

    // Generic email sending method
    async sendEmail(to, subject, html) {
        try {
            const mailOptions = {
                from: `"School Management System" <${process.env.EMAIL_USER}>`,
                to,
                subject,
                html
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log(`Email sent to ${to}: ${info.messageId}`);
            return info;
        } catch (error) {
            console.error('Email sending error:', error);
            throw new Error(`Failed to send email: ${error.message}`);
        }
    }
}

export default new EmailService();