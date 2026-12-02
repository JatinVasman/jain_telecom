import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  NotFoundException,
  Body,
  Req,
  Res,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  Ip,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { CookieOptions, Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthGuard } from './guards/auth.guard';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AvatarDto } from './dto/avatar.dto';
import { sendAvatar } from './send-avatar';
import { RateLimit } from '../../common/rate-limit/rate-limit';
import { AuthUser } from '@rental-platform/types';

const FIFTEEN_MINUTES = 15 * 60;
const DAY_MS = 24 * 60 * 60 * 1000;

type AuthenticatedRequest = Request & { sessionId?: string };

@Controller('auth')
@UseGuards(AuthGuard)
export class AuthController {
  private readonly isProd: boolean;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    this.isProd = this.configService.get<string>('nodeEnv') === 'production';
  }

  private cookieOptions(maxAge?: number): CookieOptions {
    return {
      httpOnly: true,
      secure: this.isProd,
      sameSite: 'lax',
      path: '/',
      domain: this.configService.get<string>('auth.cookieDomain'),
      ...(maxAge === undefined ? {} : { maxAge }),
    };
  }

  private setAuthCookies(
    response: Response,
    accessToken: string,
    rawSessionToken?: string,
    rememberMe?: boolean,
  ): void {
    response.cookie('access_token', accessToken, this.cookieOptions(FIFTEEN_MINUTES * 1000));
    if (rawSessionToken) {
      response.cookie(
        'session_token',
        rawSessionToken,
        this.cookieOptions((rememberMe ? 30 : 7) * DAY_MS),
      );
    }
  }

  private clearAuthCookies(response: Response): void {
    response.clearCookie('access_token', this.cookieOptions());
    response.clearCookie('session_token', this.cookieOptions());
  }

  @Public()
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit(10, FIFTEEN_MINUTES)
  async register(
    @Body() dto: RegisterDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
  ) {
    return this.authService.register(dto, ip, userAgent);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @RateLimit(30, 60)
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { response: authResult, rawSessionToken } = await this.authService.login(
      dto,
      ip,
      userAgent,
    );

    // If verification is still pending, no session is issued
    if (authResult.accessToken) {
      this.setAuthCookies(response, authResult.accessToken, rawSessionToken, dto.rememberMe);
    }

    return authResult;
  }

  @Public()
  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  @RateLimit(20, 60)
  async adminLogin(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { response: authResult, rawSessionToken } = await this.authService.adminLogin(
      dto,
      ip,
      userAgent,
    );

    this.setAuthCookies(response, authResult.accessToken, rawSessionToken, dto.rememberMe);

    return authResult;
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const rawSessionToken = request.cookies?.session_token;
    await this.authService.logout(rawSessionToken);

    this.clearAuthCookies(response);

    return { message: 'Logged out successfully' };
  }

  /**
   * Issue a new access token from the long-lived HttpOnly session cookie
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @RateLimit(60, 60)
  async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    try {
      const { user, accessToken } = await this.authService.refreshSession(
        request.cookies?.session_token,
      );
      this.setAuthCookies(response, accessToken);
      return { user };
    } catch (err: unknown) {
      if (err instanceof UnauthorizedException) this.clearAuthCookies(response);
      throw err;
    }
  }

  @Get('me')
  async getMe(@CurrentUser() user: AuthUser) {
    return { user };
  }

  @Get('me/avatar')
  async getMyAvatar(@CurrentUser('id') userId: string, @Res() response: Response) {
    const avatar = await this.authService.getAvatar(userId);
    if (!avatar) throw new NotFoundException('No profile picture');
    sendAvatar(response, avatar);
  }

  @Put('me/avatar')
  @RateLimit(20, FIFTEEN_MINUTES)
  async updateMyAvatar(@CurrentUser('id') userId: string, @Body() dto: AvatarDto) {
    return this.authService.setAvatar(userId, dto.avatar);
  }

  @Delete('me/avatar')
  @HttpCode(HttpStatus.OK)
  async removeMyAvatar(@CurrentUser('id') userId: string) {
    await this.authService.removeAvatar(userId);
    return { message: 'Profile picture removed' };
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @RateLimit(20, FIFTEEN_MINUTES)
  async verifyEmail(@Body() dto: VerifyEmailDto, @Ip() ip: string) {
    return this.authService.verifyEmail(dto.token, ip);
  }

  @Public()
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @RateLimit(5, FIFTEEN_MINUTES)
  async resendVerification(@Body() dto: ResendVerificationDto, @Ip() ip: string) {
    return this.authService.resendVerification(dto.email, ip);
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @RateLimit(5, FIFTEEN_MINUTES)
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Ip() ip: string) {
    return this.authService.forgotPassword(dto.email, ip);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @RateLimit(10, FIFTEEN_MINUTES)
  async resetPassword(@Body() dto: ResetPasswordDto, @Ip() ip: string) {
    return this.authService.resetPassword(dto.token, dto.newPassword, dto.confirmPassword, ip);
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @RateLimit(10, FIFTEEN_MINUTES)
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body() dto: ChangePasswordDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.authService.changePassword(
      userId,
      dto.currentPassword,
      dto.newPassword,
      dto.confirmPassword,
      request.sessionId,
    );
  }

  @Get('sessions')
  async getSessions(@CurrentUser('id') userId: string, @Req() request: AuthenticatedRequest) {
    const sessions = await this.authService.getUserSessions(userId, request.sessionId);
    return { sessions };
  }

  @Delete('sessions/:id')
  @HttpCode(HttpStatus.OK)
  async revokeSession(
    @CurrentUser('id') userId: string,
    @Param('id') sessionId: string,
  ) {
    await this.authService.revokeSession(userId, sessionId);
    return { message: 'Session terminated successfully' };
  }

  /**
   * Google OAuth is not implemented yet. The web app hides the button; a direct visit returns
   * to the login page with an explanation instead of starting a flow that cannot finish.
   */
  @Public()
  @Get(['google', 'google/callback'])
  googleAuth(@Res() response: Response) {
    const webUrl = this.configService.get<string>('webUrl', 'http://localhost:3000');
    return response.redirect(`${webUrl}/login?error=oauth_unconfigured`);
  }
}
