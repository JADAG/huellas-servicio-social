import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { Pet } from '../../interfaces/pet.interfaces';
import { PetService } from '../../services/pet.service';
import { KeyValuePipe } from '@angular/common';
import { FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { startWith, tap } from 'rxjs';

@Component({
  selector: 'app-pet-view',
  standalone: true,
  imports: [KeyValuePipe],
  templateUrl: './pet-view.component.html',
  styleUrl: './pet-view.component.scss'
})
export class PetViewComponent implements OnInit {
  private apiService = inject(PetService);

  data: Pet[] = [];
  filteredData: Pet[] = [];
  filter = new FormControl('', { nonNullable: true });

  private readonly _destroyRef: DestroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.apiService
      .getAllPets()
      .pipe(
        takeUntilDestroyed(this._destroyRef),
        tap((pets: Pet[]) => {
          this.data = [...pets];
          this.filteredData = [...pets];
        }),
      )
      .subscribe();

    this.filter.valueChanges
      .pipe(
        startWith(''),
        tap((term: string) => {
          this.filteredData = this.search(term);
        }),
      )
      .subscribe();
  }

  private search(text: string): Pet[] {
    const term = text.toLowerCase();
    return this.data.filter((pet: Pet) => {
      return (
        pet.petName.toLowerCase().includes(term) ||
        pet.status.toLowerCase().includes(term) ||
        pet.responsibleOwner.toLowerCase().includes(term) ||
        pet.email.toLowerCase().includes(term) ||
        pet.phoneNumbers.includes(term)
      );
    });
  }
}
