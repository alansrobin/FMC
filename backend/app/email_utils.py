import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from typing import Optional

def send_password_reset_email(to_email: str, reset_token: str, username: str) -> bool:
    """
    Send password reset email with token to user's email address.
    
    Args:
        to_email: Recipient email address
        reset_token: Password reset token
        username: User's username
    
    Returns:
        bool: True if email sent successfully, False otherwise
    """
    smtp_host = os.getenv('SMTP_HOST', 'smtp.gmail.com')
    smtp_port = int(os.getenv('SMTP_PORT', '587'))
    smtp_user = os.getenv('SMTP_USER')
    smtp_password = os.getenv('SMTP_PASSWORD')
    email_from = os.getenv('EMAIL_FROM', smtp_user)
    
    # Check if email is configured
    if not smtp_user or not smtp_password:
        print("Email configuration missing. Set SMTP_USER and SMTP_PASSWORD in .env")
        return False
    
    try:
        # Create message
        message = MIMEMultipart('alternative')
        message['Subject'] = 'Password Reset Request - Fathima Matha Church'
        message['From'] = email_from
        message['To'] = to_email
        
        # Create HTML content
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background-color: #f5b942;
                    color: #2c3e50;
                    padding: 20px;
                    text-align: center;
                    border-radius: 5px 5px 0 0;
                }}
                .content {{
                    background-color: #f9f9f9;
                    padding: 30px;
                    border: 1px solid #ddd;
                }}
                .token-box {{
                    background-color: #fff;
                    border: 2px solid #f5b942;
                    border-radius: 5px;
                    padding: 20px;
                    margin: 20px 0;
                    text-align: center;
                    font-size: 18px;
                    font-weight: bold;
                    color: #2c3e50;
                    word-break: break-all;
                }}
                .footer {{
                    background-color: #f9f9f9;
                    padding: 15px;
                    text-align: center;
                    font-size: 12px;
                    color: #666;
                    border: 1px solid #ddd;
                    border-top: none;
                    border-radius: 0 0 5px 5px;
                }}
                .warning {{
                    color: #d9534f;
                    font-size: 14px;
                    margin-top: 15px;
                }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1 style="margin: 0;">Fathima Matha Church</h1>
                <p style="margin: 5px 0 0 0;">Management System</p>
            </div>
            <div class="content">
                <h2>Password Reset Request</h2>
                <p>Hello <strong>{username}</strong>,</p>
                <p>You requested a password reset for your Church Management account.</p>
                
                <p><strong>Your password reset token is:</strong></p>
                <div class="token-box">
                    {reset_token}
                </div>
                
                <p><strong>To reset your password:</strong></p>
                <ol>
                    <li>Return to the login page</li>
                    <li>Click "Forgot Password?" and then "I have a reset token"</li>
                    <li>Enter this token and your new password</li>
                </ol>
                
                <p class="warning">⚠️ This token will expire in 1 hour.</p>
                <p style="margin-top: 20px;">If you didn't request this password reset, please ignore this email or contact support if you have concerns.</p>
            </div>
            <div class="footer">
                <p>This is an automated message from Fathima Matha Church Management System.</p>
                <p>Please do not reply to this email.</p>
            </div>
        </body>
        </html>
        """
        
        # Create plain text version as fallback
        text_content = f"""
Password Reset Request - Fathima Matha Church

Hello {username},

You requested a password reset for your Church Management account.

Your password reset token is: {reset_token}

To reset your password:
1. Return to the login page
2. Click "Forgot Password?" and then "I have a reset token"
3. Enter this token and your new password

⚠️ This token will expire in 1 hour.

If you didn't request this password reset, please ignore this email.

---
Fathima Matha Church Management System
        """
        
        # Attach both versions
        part1 = MIMEText(text_content, 'plain')
        part2 = MIMEText(html_content, 'html')
        message.attach(part1)
        message.attach(part2)
        
        # Connect to SMTP server and send
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()  # Enable TLS encryption
            server.login(smtp_user, smtp_password)
            server.send_message(message)
        
        print(f"Password reset email sent successfully to {to_email}")
        return True
        
    except Exception as e:
        print(f"Failed to send email: {str(e)}")
        return False
