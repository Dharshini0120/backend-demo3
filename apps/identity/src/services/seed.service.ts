import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FacilityType } from '../entities/facility-type.entity';
import { ServiceLine } from '../entities/service-line.entity';
import { Role } from '../entities/rolesandpermission.entity';
import { RolesPermissionsSeed } from '../../../../roles-permissions.seed';
import { MappingService } from './mapping.service';
@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectModel(FacilityType.name) private facilityTypeModel: Model<FacilityType>,
    @InjectModel(ServiceLine.name) private serviceLineModel: Model<ServiceLine>,
    @InjectModel(Role.name) private roleModel: Model<Role>, // Use Role model
    private readonly mappingService: MappingService,
  ) { }

  async onModuleInit() {
    await this.seedFacilityTypes();
    await this.seedServiceLines();
    await this.seedRoles();
    await this.seedFacilityServiceMappings();
  }

  private async seedFacilityTypes() {
    const count = await this.facilityTypeModel.countDocuments();
    if (count === 0) {
      const facilityTypes = [
        { name: 'Academic Hospital', description: 'A teaching hospital affiliated with a medical school' },
        { name: 'Community Hospital', description: 'A non-teaching local hospital providing general healthcare' },
        { name: 'Veterans Hospital', description: 'A hospital specifically for military veterans' },
        { name: 'County/State Hospital', description: 'Publicly funded hospital operated by county or state government' },
        { name: 'Critical Access Hospital', description: 'A small facility that gives limited outpatient and inpatient hospital services to people in rural areas' },
        { name: 'Integrated Healthcare System', description: 'A network of healthcare facilities under a unified management' },
        { name: 'Outpatient Dialysis', description: 'A facility providing dialysis treatment without overnight stay' },
        { name: 'Skilled Nursing', description: 'A facility that offers 24-hour nursing care for patients requiring rehabilitation or medical attention' },
        { name: 'Long-Term Acute Care', description: 'A hospital designed for patients with serious medical conditions requiring extended hospital stays' },
        { name: 'Psychiatric/Behavioral Health', description: 'A facility specializing in mental and behavioral health treatment' },
        { name: 'Mental Health Facility', description: 'A center dedicated to diagnosing and treating mental health disorders' },
        { name: 'Rehabilitation Hospital', description: 'A hospital focusing on therapy and rehabilitation for patients recovering from serious illnesses or injuries' },
        { name: 'Ambulatory Surgical Center', description: 'A healthcare facility where surgeries not requiring hospital admission are performed' },
        { name: 'Home Health Care', description: 'Services provided in a patient’s home for medical or personal care needs' },
        { name: 'Hospice', description: 'A facility or program providing palliative care for terminally ill patients' },
      ];

      await this.facilityTypeModel.insertMany(facilityTypes);
      console.log('Facility types seeded successfully');
    }
  }

  private async seedServiceLines() {
    const count = await this.serviceLineModel.countDocuments();
    if (count === 0) {
      const serviceLines = [
        { name: 'Ambulatory Surgical', description: 'Outpatient surgical services' },
        { name: 'Assisted Living', description: 'Supportive housing for elderly or disabled' },
        { name: 'Bone Marrow Transplant', description: 'Bone marrow/stem cell transplantation services' },
        { name: 'Burn', description: 'Treatment for burn injuries' },
        { name: 'Cardiology', description: 'Heart and cardiovascular care' },
        { name: 'Cardiovascular & Open Heart Surgery', description: 'Heart and vascular surgical procedures' },
        { name: 'Complex Wound Care', description: 'Advanced wound management and healing services' },
        { name: 'Compounding Pharmacy', description: 'Customized medications for patient needs' },
        { name: 'Dermatology', description: 'Skin care and treatment services' },
        { name: 'Dialysis (Hemo and/or Peritoneal)', description: 'Kidney dialysis services' },
        { name: 'Emergency', description: 'Emergency care services' },
        { name: 'General Surgery', description: 'Routine surgical procedures' },
        { name: 'Gynecologic', description: 'Women’s reproductive health services' },
        { name: 'Home Health', description: 'Healthcare services provided at home' },
        { name: 'Hospice', description: 'End-of-life palliative care' },
        { name: 'Industrial/Occupational Health', description: 'Workplace-related health services' },
        { name: 'Inpatient Bariatric Surgery', description: 'Weight loss surgical procedures in hospital' },
        { name: 'Inpatient Maxillofacial/Dental Surgery', description: 'Hospital-based facial and dental surgery' },
        { name: 'Inpatient Mental Health/Psych', description: 'Psychiatric care in a hospital setting' },
        { name: 'Inpatient Rehabilitation', description: 'Rehab services for recovering patients' },
        { name: 'Intensive Care', description: 'Critical care for severely ill patients' },
        { name: 'Intermediate Care/Step-down', description: 'Care between ICU and general care' },
        { name: 'Long-Term Acute Care', description: 'Extended care for seriously ill patients' },
        { name: 'Medical/Surgical', description: 'General medical and surgical inpatient services' },
        { name: 'Neonatal Intensive Care', description: 'Critical care for newborns' },
        { name: 'Neurology', description: 'Brain and nervous system care' },
        { name: 'Obstetric', description: 'Pregnancy and childbirth services' },
        { name: 'Oncology', description: 'Cancer diagnosis and treatment' },
        { name: 'Orthopedic Surgery (Advanced)', description: 'Specialized bone and joint surgery' },
        { name: 'Pediatric', description: 'Children’s healthcare' },
        { name: 'Plastics/Reconstructive Surgery', description: 'Cosmetic and reconstructive procedures' },
        { name: 'Residential Care', description: 'Live-in healthcare facility services' },
        { name: 'Skilled Nursing', description: 'Nursing services requiring medical skill' },
        { name: 'Solid Organ Transplant', description: 'Organ transplantation services' },
        { name: 'Stroke Center', description: 'Specialized care for stroke patients' },
        { name: 'Urgent Care', description: 'Walk-in immediate care for non-life-threatening conditions' },
        { name: 'Hemodialysis', description: 'Blood-filtering treatment for kidney failure patients' },
        { name: 'Peritoneal Dialysis', description: 'Dialysis treatment using the peritoneum in the abdomen' },
        { name: 'Plasmapheresis', description: 'Procedure that removes plasma from the blood' },
        { name: 'Skilled Nursing to include Rehabilitation', description: 'Skilled nursing services with integrated rehab care' },
        { name: 'Ventilated Skilled Nursing', description: 'Nursing care for patients requiring mechanical ventilation' },
        { name: 'Inpatient Psych/Mental Health', description: 'Comprehensive psychiatric care in a hospital setting' },
        { name: 'Rehabilitation Medicine/Care', description: 'Medical care focused on restoring functional ability' },
        { name: 'Cosmetic Surgery', description: 'Elective aesthetic procedures such as breast reduction or abdominoplasty' },
        { name: 'Gastroenterology', description: 'Digestive system care including appendectomy, cholecystectomy, hernia repair' },
        { name: 'Orthopedic', description: 'Bone and joint care including arthroscopy/plasty and laminectomy' },
        { name: 'Palliative (Pain Management)', description: 'Specialized care focused on relieving pain and improving quality of life' },
        { name: 'Eyes', description: 'Ophthalmic procedures including cataract surgery' },
        { name: 'Ears/Nose/Throat', description: 'ENT care including myringotomy and tonsillectomy' },
        { name: 'Hospice Care', description: 'Specialized palliative care for terminally ill patients' },
      ];

      await this.serviceLineModel.insertMany(serviceLines);
      console.log('Service lines seeded successfully');
    }
  }

  async seedRoles() {
    for (const role of RolesPermissionsSeed) {
      const existing = await this.roleModel.findOne({ roleslug: role.roleslug });

      if (!existing) {
        // Create new role if it doesn't exist
        const newRole = new this.roleModel({
          roleName: role.roleName,
          roleslug: role.roleslug,
          modules: role.modules,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        await newRole.save();
        console.log(`Seeded role: ${role.roleName}`);
      } else {
        console.log(`Role already exists: ${role.roleName}, skipping`);
      }
    }
  }

  private async seedFacilityServiceMappings() {
    const mappings = [
      {
        facilityType: 'Academic Hospital',
        services: [
          'Ambulatory Surgical',
          'Assisted Living',
          'Bone Marrow Transplant',
          'Burn',
          'Cardiology',
          'Cardiovascular & Open Heart Surgery',
          'Complex Wound Care',
          'Compounding Pharmacy',
          'Dermatology',
          'Dialysis (Hemo and/or Peritoneal)',
          'Emergency',
          'General Surgery',
          'Gynecologic',
          'Home Health',
          'Hospice',
          'Industrial/Occupational Health',
          'Inpatient Bariatric Surgery',
          'Inpatient Maxillofacial/Dental Surgery',
          'Inpatient Mental Health/Psych',
          'Inpatient Rehabilitation',
          'Intensive Care',
          'Intermediate Care/Step-down',
          'Long-Term Acute Care',
          'Medical/Surgical',
          'Neonatal Intensive Care',
          'Neurology',
          'Obstetric',
          'Oncology',
          'Orthopedic Surgery (Advanced)',
          'Pediatric',
          'Plastics/Reconstructive Surgery',
          'Residential Care',
          'Skilled Nursing',
          'Solid Organ Transplant',
          'Stroke Center',
          'Urgent Care'
        ]
      },
      {
        facilityType: 'Community Hospital',
        services: [
          'Ambulatory Surgical',
          'Assisted Living',
          'Bone Marrow Transplant',
          'Burn',
          'Cardiology',
          'Cardiovascular & Open Heart Surgery',
          'Complex Wound Care',
          'Compounding Pharmacy',
          'Dermatology',
          'Dialysis (Hemo and/or Peritoneal)',
          'Emergency',
          'General Surgery',
          'Gynecologic',
          'Home Health',
          'Hospice',
          'Industrial/Occupational Health',
          'Inpatient Bariatric Surgery',
          'Inpatient Maxillofacial/Dental Surgery',
          'Inpatient Mental Health/Psych',
          'Inpatient Rehabilitation',
          'Intensive Care',
          'Intermediate Care/Step-down',
          'Long-Term Acute Care',
          'Medical/Surgical',
          'Neonatal Intensive Care',
          'Neurology',
          'Obstetric',
          'Oncology',
          'Orthopedic Surgery (Advanced)',
          'Pediatric',
          'Plastics/Reconstructive Surgery',
          'Residential Care',
          'Skilled Nursing',
          'Solid Organ Transplant',
          'Stroke Center',
          'Urgent Care'
        ]
      },
      {
        facilityType: 'Veterans Hospital',
        services: [
          'Ambulatory Surgical',
          'Assisted Living',
          'Bone Marrow Transplant',
          'Burn',
          'Cardiology',
          'Cardiovascular & Open Heart Surgery',
          'Complex Wound Care',
          'Compounding Pharmacy',
          'Dermatology',
          'Dialysis (Hemo and/or Peritoneal)',
          'Emergency',
          'General Surgery',
          'Gynecologic',
          'Home Health',
          'Hospice',
          'Industrial/Occupational Health',
          'Inpatient Bariatric Surgery',
          'Inpatient Maxillofacial/Dental Surgery',
          'Inpatient Mental Health/Psych',
          'Inpatient Rehabilitation',
          'Intensive Care',
          'Intermediate Care/Step-down',
          'Long-Term Acute Care',
          'Medical/Surgical',
          'Neonatal Intensive Care',
          'Neurology',
          'Obstetric',
          'Oncology',
          'Orthopedic Surgery (Advanced)',
          'Pediatric',
          'Plastics/Reconstructive Surgery',
          'Residential Care',
          'Skilled Nursing',
          'Solid Organ Transplant',
          'Stroke Center',
          'Urgent Care'
        ]
      },
      {
        facilityType: 'County/State Hospital',
        services: [
          'Ambulatory Surgical',
          'Assisted Living',
          'Bone Marrow Transplant',
          'Burn',
          'Cardiology',
          'Cardiovascular & Open Heart Surgery',
          'Complex Wound Care',
          'Compounding Pharmacy',
          'Dermatology',
          'Dialysis (Hemo and/or Peritoneal)',
          'Emergency',
          'General Surgery',
          'Gynecologic',
          'Home Health',
          'Hospice',
          'Industrial/Occupational Health',
          'Inpatient Bariatric Surgery',
          'Inpatient Maxillofacial/Dental Surgery',
          'Inpatient Mental Health/Psych',
          'Inpatient Rehabilitation',
          'Intensive Care',
          'Intermediate Care/Step-down',
          'Long-Term Acute Care',
          'Medical/Surgical',
          'Neonatal Intensive Care',
          'Neurology',
          'Obstetric',
          'Oncology',
          'Orthopedic Surgery (Advanced)',
          'Pediatric',
          'Plastics/Reconstructive Surgery',
          'Residential Care',
          'Skilled Nursing',
          'Solid Organ Transplant',
          'Stroke Center',
          'Urgent Care'
        ]
      },
      {
        facilityType: 'Critical Access Hospital',
        services: [
          'Ambulatory Surgical',
          'Assisted Living',
          'Bone Marrow Transplant',
          'Burn',
          'Cardiology',
          'Cardiovascular & Open Heart Surgery',
          'Complex Wound Care',
          'Compounding Pharmacy',
          'Dermatology',
          'Dialysis (Hemo and/or Peritoneal)',
          'Emergency',
          'General Surgery',
          'Gynecologic',
          'Home Health',
          'Hospice',
          'Industrial/Occupational Health',
          'Inpatient Bariatric Surgery',
          'Inpatient Maxillofacial/Dental Surgery',
          'Inpatient Mental Health/Psych',
          'Inpatient Rehabilitation',
          'Intensive Care',
          'Intermediate Care/Step-down',
          'Long-Term Acute Care',
          'Medical/Surgical',
          'Neonatal Intensive Care',
          'Neurology',
          'Obstetric',
          'Oncology',
          'Orthopedic Surgery (Advanced)',
          'Pediatric',
          'Plastics/Reconstructive Surgery',
          'Residential Care',
          'Skilled Nursing',
          'Solid Organ Transplant',
          'Stroke Center',
          'Urgent Care'
        ]
      },
      {
        facilityType: 'Integrated Healthcare System',
        services: [
          'Ambulatory Surgical',
          'Assisted Living',
          'Bone Marrow Transplant',
          'Burn',
          'Cardiology',
          'Cardiovascular & Open Heart Surgery',
          'Complex Wound Care',
          'Compounding Pharmacy',
          'Dermatology',
          'Dialysis (Hemo and/or Peritoneal)',
          'Emergency',
          'General Surgery',
          'Gynecologic',
          'Home Health',
          'Hospice',
          'Industrial/Occupational Health',
          'Inpatient Bariatric Surgery',
          'Inpatient Maxillofacial/Dental Surgery',
          'Inpatient Mental Health/Psych',
          'Inpatient Rehabilitation',
          'Intensive Care',
          'Intermediate Care/Step-down',
          'Long-Term Acute Care',
          'Medical/Surgical',
          'Neonatal Intensive Care',
          'Neurology',
          'Obstetric',
          'Oncology',
          'Orthopedic Surgery (Advanced)',
          'Pediatric',
          'Plastics/Reconstructive Surgery',
          'Residential Care',
          'Skilled Nursing',
          'Solid Organ Transplant',
          'Stroke Center',
          'Urgent Care'
        ]
      },
      {
        facilityType: 'Outpatient Dialysis',
        services: [
          'Hemodialysis',
          'Peritoneal Dialysis',
          'Plasmapheresis'
        ]
      },
      {
        facilityType: 'Skilled Nursing',
        services: [
          'Skilled Nursing',
          'Rehabilitation Medicine/Care',
          'Ventilated Skilled Nursing',
          'Assisted Living'
        ]
      },
      {
        facilityType: 'Long-Term Acute Care',
        services: ['Long-Term Acute Care']
      },
      {
        facilityType: 'Psychiatric/Behavioral Health or Mental Health Facility',
        services: [
          'Inpatient Psych/Mental Health'
        ]
      },
      {
        facilityType: 'Rehabilitation Hospital',
        services: ['Rehabilitation Medicine/Care Medicine/Care']
      },
      {
        facilityType: 'Ambulatory Surgical Center',
        services: [
          'Burn',
          'Complex Wound Care',
          'Dermatology',
          'Cosmetic Surgery',
          'Obstetric',
          'Gynecologic',
          'Gastroenterology',
          'Orthopedic',
          'Palliative (Pain Management)',
          'Eyes',
          'Ears/Nose/Throat'
        ]
      },
      {
        facilityType: 'Home Health Care',
        services: ['Home Health Care']
      },
      {
        facilityType: 'Hospice',
        services: ['Hospice Care']
      }
      // Add more if needed
    ];

    for (const map of mappings) {
      await this.mappingService.createMappings({
        facilityType: map.facilityType,
        services: map.services,
      });
    }

    console.log('Facility type → service line mappings seeded successfully');
  }


}
