import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe, CommonModule, DecimalPipe } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
} from '@angular/forms';
import { NgbHighlight } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { SurveyService } from '../../services/survey.service';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    AsyncPipe,
    ReactiveFormsModule,
    NgbHighlight,
  ],
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss'],
  providers: [DecimalPipe],
})
export class FormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private surveyService = inject(SurveyService);
  private router = inject(Router);

  surveyForm: FormGroup;

  constructor() {
    /*
    this.surveyForm = this.fb.group({
      hasPets: ['', Validators.required],
      petType: ['', Validators.required],
      pets: this.fb.array([]),
    });
    */

    this.surveyForm = this.fb.group({
      hasPets: ['', Validators.required],
      petType: ['', Validators.required],
      pets: this.fb.array([]),
    
      interestedInAnimalWelfareTalk: [''],
      livingConditionsInColony: [''],
      sufficientVeterinaryFacilities: [''],
      petFamilyRelationship: [''],
      strayPetsInColony: [''],
      strayPetHealth: [''],
      signsOfAbuseOrAbandonment: [''],
      uncontrolledReproduction: [''],
      awarenessOfSpayNeuterCampaigns: [''],
      willingnessToContribute: [''],
      generalComments: [''],
    });
  }

  ngOnInit(): void {
    // Escucha los cambios en el control petType
    this.surveyForm.get('petType')?.valueChanges.subscribe((petType) => {
      this.updatePets(petType);
    });
  }

  get pets(): FormArray {
    return this.surveyForm.get('pets') as FormArray;
  }

  updatePets(petType: string): void {
    this.pets.clear();
    if (petType === 'Perro' || petType === 'Otro' || petType === 'Gato' || petType === 'Ambos') {
      const petTypes = petType === 'Ambos' ? ['Perro', 'Gato', 'Otro'] : [petType];
      petTypes.forEach((type) => {
        const petGroup = this.fb.group({
          type: [type],
          count: [1, Validators.required],
          details: this.fb.array([]),
        });
        this.pets.push(petGroup);
      });
      this.updatePetCount(0);
      if (petType === 'Ambos') {
        this.updatePetCount(1);
      }
    }
  }

  updatePetCount(index: number): void {
    const count = this.pets.at(index).get('count')?.value;
    const detailsArray = this.pets.at(index).get('details') as FormArray;
    while (detailsArray.length < count) {
      detailsArray.push(this.createPetDetailGroup());
    }
    while (detailsArray.length > count) {
      detailsArray.removeAt(detailsArray.length - 1);
    }
  }

  createPetDetailGroup(): FormGroup {
    return this.fb.group({
      identified: ['', Validators.required],
      spayedNeutered: ['', Validators.required],
      reasonNotSpayedNeutered: [''],
      vaccinationUpToDate: ['', Validators.required],
      dewormingFrequency: ['', Validators.required],
      vetVisitFrequency: ['', Validators.required],
      foodWaterFrequency: ['', Validators.required],
      petLivingSpace: ['', Validators.required],
      petSpaceConditions: ['', Validators.required],
    });
  }

  getPetDetails(index: number): FormArray {
    return this.pets.at(index).get('details') as FormArray;
  }

  onSubmit(): void {

    if (this.surveyForm.valid) {
      this.surveyService
        .submitForm(this.surveyForm.value)
        .then(() => this.router.navigateByUrl('/survey'))
        .catch((err) => console.error('Survey submission failed:', err));
    }
  }
}
