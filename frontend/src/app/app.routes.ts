import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { StudentComponent } from './components/student/student.component';
import { SurveyComponent } from './components/survey/survey.component';
import { ContactComponent } from './components/contact/contact.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { LoginComponent } from './components/login/login.component';
import { FormComponent } from './components/form/form.component';
import { ActivityComponent } from './components/activity/activity.component';
import { ActivityListComponent } from './components/activity-list/activity-list.component';
import { SignupComponent } from './components/signup/signup.component';
import { PetViewComponent } from './components/pet-view/pet-view.component';
import { SobreMiComponent } from './components/sobre-mi/sobre-mi.component';
import { AdminHome } from './components/admin-home/admin-home';
import { ActivityDetail } from './components/activity-detail/activity-detail';
import { StudentDetail } from './components/student-detail/student-detail';
import { StudentProfile } from './components/student-profile/student-profile';
import { QuickActivitiesComponent } from './components/quick-activities/quick-activities';
import { TalkListComponent } from './components/talk-list/talk-list';
import { TalkDetailComponent } from './components/talk-detail/talk-detail';
import { CampaignListComponent } from './components/campaign-list/campaign-list';
import { CampaignDetailComponent } from './components/campaign-detail/campaign-detail';
import { AdoptionListComponent } from './components/adoption-list/adoption-list';
import { AdoptionDetailComponent } from './components/adoption-detail/adoption-detail';
import { IdentificationListComponent } from './components/identification-list/identification-list';
import { IdentificationDetailComponent } from './components/identification-detail/identification-detail';
import { AccreditationListComponent } from './components/accreditation-list/accreditation-list';
import { VolunteerDetail } from './components/volunteer-detail/volunteer-detail';
import { VolunteerRequest } from './components/volunteer-request/volunteer-request';
import { JoinRequestList } from './components/join-request-list/join-request-list';
import { VolunteerProfile } from './components/volunteer-profile/volunteer-profile';
import { MyAccreditationsComponent } from './components/my-accreditations/my-accreditations';
import { PublicIdentificationForm } from './components/public-identification-form/public-identification-form';
import { PublicAdoptionForm } from './components/public-adoption-form/public-adoption-form';
import { PublicCampaignForm } from './components/public-campaign-form/public-campaign-form';
import { PublicTalkForm } from './components/public-talk-form/public-talk-form';
import { OnboardingPhaseComponent } from './components/onboarding/onboarding-phase.component';
import { ExpedienteRecibidoComponent } from './components/onboarding/expediente-recibido.component';

import { AuthGuard, PublicGuard, OnboardingGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomeComponent },
      { path: 'my-accreditations', component: MyAccreditationsComponent },
      { path: 'student-profile', component: StudentProfile },
      { path: 'admin/home', component: AdminHome },
      { path: 'admin/quick-activities', component: QuickActivitiesComponent },
      { path: 'admin/talks', component: TalkListComponent },
      { path: 'admin/talks/:id', component: TalkDetailComponent },
      { path: 'admin/adoptions', component: AdoptionListComponent },
      { path: 'admin/adoptions/:id', component: AdoptionDetailComponent },
      { path: 'admin/identifications', component: IdentificationListComponent },
      { path: 'admin/identifications/:id', component: IdentificationDetailComponent },
      {
        path: 'admin/accreditations',
        component: AccreditationListComponent,
      },
      { path: 'admin/join-requests', component: JoinRequestList },
      {
        path: 'volunteer-detail/:id',
        component: VolunteerDetail,
      },
      { path: 'volunteer-profile', component: VolunteerProfile },
      { path: 'activity-list', component: ActivityListComponent },
      { path: 'activity-list/:id', component: ActivityDetail },
      { path: 'admin/campaigns', component: CampaignListComponent },
      { path: 'admin/campaigns/:id', component: CampaignDetailComponent },
      { path: 'activity', component: ActivityComponent },
      { path: 'student', component: StudentComponent },
      { path: 'survey', component: SurveyComponent },
      { path: 'contact', component: ContactComponent },
      { path: 'pets', component: PetViewComponent },
      { path: 'survey/form', component: FormComponent },
      { path: 'sobre-mi', component: SobreMiComponent },
      { path: 'student/:id', component: StudentDetail },

    ],
  },
  {
    path: 'onboarding',
    canActivate: [OnboardingGuard],
    children: [
      { path: '', redirectTo: 'phase-1', pathMatch: 'full' },
      { path: 'phase-1', component: OnboardingPhaseComponent },
      { path: 'phase-2', component: OnboardingPhaseComponent },
      { path: 'phase-3', component: OnboardingPhaseComponent },
      { path: 'phase-4', component: OnboardingPhaseComponent },
      { path: 'expediente', component: ExpedienteRecibidoComponent },
    ],
  },
  {
    path: 'auth',
    canActivate: [PublicGuard],
    children: [
      { path: 'signup', component: SignupComponent },
      { path: 'register', component: SignupComponent },
      { path: 'login', component: LoginComponent },
    ],
  },
  {
    path: 'formularios/adopciones',
    component: PublicAdoptionForm,
  },
  {
    path: 'formularios/platicas',
    component: PublicTalkForm,
  },
  {
    path: 'formularios/campanas',
    component: PublicCampaignForm,
  },
  {
    path: 'formularios/placas',
    component: PublicIdentificationForm,
  },
  {
    path: 'volunteer-request',
    component: SignupComponent,
  },
  { path: '**', component: NotFoundComponent }, // wildcard route for a 404 page
];
