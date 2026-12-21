import {
    ChangeDetectorRef,
    Component,
    OnInit,
    inject,
  } from '@angular/core';
  
  import { DatePipe } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  import { Router } from '@angular/router';
  
  import { CampaignService } from '../../services/campaign.service';
  
  @Component({
    selector: 'app-campaign-list',
    templateUrl: './campaign-list.html',
    styleUrl: './campaign-list.scss',
    imports: [DatePipe, FormsModule],
  })
  export class CampaignListComponent implements OnInit {
    private campaignService = inject(CampaignService);
    private cdr = inject(ChangeDetectorRef);
    private router = inject(Router);
  
    campaigns: any[] = [];
    isLoading = true;
    showCreateForm = false;
    isCreatingCampaign = false;

    newCampaign = {
    responsibleName: '',
    responsibleAge: null as number | null,
    responsibleGender: '',
    street: '',
    neighborhood: '',
    municipality: '',
    email: '',
    phone: '',
    payment: '',
    howDidYouHearAboutHuellas: '',
    socialNetwork: '',
    socialAccount: '',
    recommendedHuellasOnSocialMedia: false,
    petName: '',
    species: 'DOG',
    petGender: '',
    breed: '',
    size: '',
    petAge: null as number | null,
    weight: null as number | null,
    sterilizationDate: '',
    sterilizationLocation: '',
    campaignType: '',
    veterinarian: '',
    comments: '',
    };
  
    ngOnInit(): void {
      this.loadCampaigns();
    }
  
    loadCampaigns(): void {
      this.isLoading = true;
  
      this.campaignService.getAllCampaigns().subscribe({
        next: (response: any) => {
  
          this.campaigns = response.data.documents;
          this.isLoading = false;
  
          this.cdr.detectChanges();
        },
  
        error: (error) => {
          console.error(
            '🔴 ERROR CARGANDO CAMPAÑAS:',
            error,
          );
  
          this.campaigns = [];
          this.isLoading = false;
  
          this.cdr.detectChanges();
        },
      });
    }

    openCreateForm(): void {
        this.showCreateForm = true;
      }
      
      closeCreateForm(): void {
        this.showCreateForm = false;
      
        this.newCampaign = {
          responsibleName: '',
          responsibleAge: null,
          responsibleGender: '',
          street: '',
          neighborhood: '',
          municipality: '',
          email: '',
          phone: '',
          payment: '',
          howDidYouHearAboutHuellas: '',
          socialNetwork: '',
          socialAccount: '',
          recommendedHuellasOnSocialMedia: false,
          petName: '',
          species: 'DOG',
          petGender: '',
          breed: '',
          size: '',
          petAge: null,
          weight: null,
          sterilizationDate: '',
          sterilizationLocation: '',
          campaignType: '',
          veterinarian: '',
          comments: '',
        };
      }
      
      createCampaign(): void {
        if (
          !this.newCampaign.responsibleName ||
          !this.newCampaign.petName ||
          !this.newCampaign.species
        ) {
          return;
        }
      
        this.isCreatingCampaign = true;
      
        this.campaignService
          .createCampaign(this.newCampaign)
          .subscribe({
            next: (response: any) => {
      
              const newCampaign =
                response.data.document;
      
              this.campaigns = [
                newCampaign,
                ...this.campaigns,
              ];
      
              this.isCreatingCampaign = false;
      
              this.closeCreateForm();
      
              this.cdr.detectChanges();
            },
      
            error: (error) => {
              console.error(
                '🔴 ERROR CREANDO CAMPAÑA:',
                error,
              );
      
              this.isCreatingCampaign = false;
      
              this.cdr.detectChanges();
            },
          });
      }
  
    viewCampaign(id: string): void {
      this.router.navigate(['/admin/campaigns', id]);
    }

    copyCampaignFormLink(): void {
        const formUrl =
          `${window.location.origin}/formularios/campanas`;
      
        navigator.clipboard.writeText(formUrl).then(() => {
          alert('Formulario copiado correctamente');
        });
      }
  }