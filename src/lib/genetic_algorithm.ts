// lib/genetic_algorithm.ts

export interface InputData {
    courses: any[];
    rooms: any[];
    slots: any[];
}

export class GeneticAlgorithm {
    private courses: any[];
    private rooms: any[];
    private slots: any[];
    private populationSize: number = 50;
    private mutationRate: number = 0.1;

    constructor(data: InputData) {
        this.courses = data.courses;
        this.rooms = data.rooms;
        this.slots = data.slots;
    }

    // A "Chromosome" represents one possible timetable
    private createRandomChromosome() {
        return this.courses.map(course => ({
            courseId: course.id,
            roomId: this.rooms[Math.floor(Math.random() * this.rooms.length)].id,
            slotIndex: Math.floor(Math.random() * this.slots.length)
        }));
    }

    // THE BRAIN: This function calculates how "Good" a timetable is.
    // Score of 1000 = Perfect (No Clashes).
    calculateFitness(genes: any[]) {
        let fitness = 1000;
        let clashes = 0;

        for (let i = 0; i < genes.length; i++) {
            const geneA = genes[i];
            const courseA = this.courses.find(c => c.id === geneA.courseId);
            const slotA = this.slots[geneA.slotIndex];
            const roomA = this.rooms.find(r => r.id === geneA.roomId);

            // Constraint: Room Capacity Check (Soft Constraint)
            if (courseA.batch && roomA.capacity < courseA.batch.studentCount) {
                fitness -= 10; // Penalty for putting a large batch in a small room
            }

            for (let j = i + 1; j < genes.length; j++) {
                const geneB = genes[j];
                const courseB = this.courses.find(c => c.id === geneB.courseId);
                const slotB = this.slots[geneB.slotIndex];

                // Check if they are at the same time on the same day
                if (slotA.day === slotB.day && slotA.startTime === slotB.startTime) {
                    
                    // 1. Room Clash
                    if (geneA.roomId === geneB.roomId) {
                        fitness -= 100;
                        clashes++;
                    }

                    // 2. Faculty Clash (Same teacher in two places)
                    if (courseA.facultyId && courseA.facultyId === courseB.facultyId) {
                        fitness -= 100;
                        clashes++;
                    }

                    // 3. Batch Clash (Same students in two places)
                    if (courseA.batchId && courseA.batchId === courseB.batchId) {
                        fitness -= 100;
                        clashes++;
                    }
                }
            }
        }
        return { fitness: Math.max(0, fitness), clashes };
    }

    // Standard Genetic Algorithm "Evolve" process
    run(generations: number) {
        let population = Array.from({ length: this.populationSize }, () => ({
            genes: this.createRandomChromosome(),
            fitness: 0
        }));

        for (let g = 0; g < generations; g++) {
            // 1. Calculate Fitness for all
            population.forEach(ind => {
                ind.fitness = this.calculateFitness(ind.genes).fitness;
            });

            // 2. Sort by best fitness
            population.sort((a, b) => b.fitness - a.fitness);

            // If we found a perfect solution, stop early
            if (population[0].fitness >= 1000) break;

            // 3. Crossover & Mutation (Create next generation)
            const nextGen = population.slice(0, 10); // Keep top 10 (Elitism)
            while (nextGen.length < this.populationSize) {
                const parentA = population[Math.floor(Math.random() * 20)];
                const parentB = population[Math.floor(Math.random() * 20)];
                
                const childGenes = parentA.genes.map((gene, idx) => {
                    // Crossover
                    let currentGene = Math.random() > 0.5 ? gene : parentB.genes[idx];
                    
                    // Mutation (Randomly change room or slot)
                    if (Math.random() < this.mutationRate) {
                        if (Math.random() > 0.5) {
                            currentGene.roomId = this.rooms[Math.floor(Math.random() * this.rooms.length)].id;
                        } else {
                            currentGene.slotIndex = Math.floor(Math.random() * this.slots.length);
                        }
                    }
                    return { ...currentGene };
                });

                nextGen.push({ genes: childGenes, fitness: 0 });
            }
            population = nextGen;
        }

        return population[0];
    }
}