from django.urls import path
from . import views

urlpatterns = [
    path('simulate_sdc/', views.simulate_superdense_coding, name='simulate_sdc'),
    path('simulate_custom/', views.simulate_custom_circuit, name='simulate_custom'),
]